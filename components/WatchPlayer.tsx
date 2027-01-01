"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatClock } from "@/lib/tv-library";
import { beatWatch } from "@/lib/heartbeat";

/**
 * The app's video player — a YouTube player that can SAY when a
 * video actually plays (a plain iframe keeps that to itself).
 *
 * It exists for the video-watch heart (Jason, Oct 29, 2026): a
 * video watched in the app sets a gold heart on the watcher's
 * place on the Earth map. The beat (lib/heartbeat.ts `beatWatch`)
 * fires from the player's PLAYING state and nowhere else — never
 * on a page view, never on a door tap alone — and its dedupe
 * (once per browser session per video) lives in the beat itself,
 * so every surface that plays through here counts the same honest
 * way. Surfaces that merely link out after VideoChoice fire
 * nothing, exactly as before: the heart is for watching HERE.
 *
 * The player pattern is WelcomeFilm's, proven there Oct 29: the
 * IFrame API swaps its target element for the iframe, so it is
 * given a throwaway mount inside our host div and React's own
 * tree stays exactly as React left it.
 */

// The YouTube IFrame API, loaded once per page (module-level, so
// every player on the page shares the one load).
let ytApiPromise: Promise<void> | null = null;
export function loadYouTubeApi(): Promise<void> {
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    const w = window as unknown as {
      YT?: { Player: unknown };
      onYouTubeIframeAPIReady?: () => void;
    };
    if (w.YT && typeof w.YT.Player === "function") {
      resolve();
      return;
    }
    const prev = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

interface YtPlayer {
  destroy: () => void;
  getIframe: () => HTMLIFrameElement;
  playVideo?: () => void;
  pauseVideo?: () => void;
  seekTo?: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getPlayerState?: () => number;
  getVideoLoadedFraction?: () => number;
  setPlaybackRate?: (rate: number) => void;
  getPlaybackRate?: () => number;
  setVolume?: (volume: number) => void;
  getVolume?: () => number;
  mute?: () => void;
  unMute?: () => void;
  isMuted?: () => boolean;
}

/** Playback speeds offered on our player bar (Jason, Dec 31,
 *  2026): Teddy slower or faster, the viewer's choice. */
export const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5];

/** One press of the remote's rewind / fast-forward (Jason,
 *  Dec 28, 2026: "there's no way to fast forward on the TV
 *  app"). Repeated presses accumulate from the pending target,
 *  so three quick presses really move 45 seconds even while
 *  the player is still buffering to the first one. */
export const SEEK_STEP_SECONDS = 15;
/** Chapter marker inside a film (Jason, Dec 31, 2026): a named
 *  moment taken from the film's own captions/description —
 *  never an invented timestamp. */
export type FilmChapter = { label: string; seconds: number };
/** YouTube's own end screen rises in the final stretch (last
 *  5–20s) INSIDE the iframe, and its card carries the family
 *  out to YouTube (Jason's couch photo, Dec 28, 2026: Behold
 *  the Earth end card at 2:07 of Enoch 1). So the TV player
 *  shields the iframe for the final 25s — clicks land on us,
 *  never on YouTube's card — and tells the hub at 20s remaining
 *  so OUR next-in-series card covers that stretch instead,
 *  playing the next film here in the app. */
export const END_SCREEN_SHIELD_SECONDS = 25;
export const END_SCREEN_COVER_SECONDS = 20;
export function seekTarget(current: number, delta: number, duration: number): number {
  const max = duration > 0 ? Math.max(0, duration - 1) : Number.POSITIVE_INFINITY;
  return Math.min(max, Math.max(0, current + delta));
}

export default function WatchPlayer({
  videoId,
  title,
  autoplay = true,
  onEnded,
  onNearEnd,
  startSeconds,
  onProgress,
  seekControls = false,
  chapters,
}: {
  videoId: string;
  title: string;
  /** Resume where the family left off (TruVINE TV continue
   *  watching, Jason Dec 28, 2026). */
  startSeconds?: number;
  /** Reports position/duration while playing and on pause, so
   *  the hub can remember where to resume. */
  onProgress?: (position: number, duration: number) => void;
  /** Doors that the reader just chose ("Watch here") autoplay, as
   *  they always have; players standing open on a page (the
   *  Parables films) wait for their own tap, as they always have. */
  autoplay?: boolean;
  onEnded?: () => void;
  /** Fires once when the film enters its final stretch
   *  (END_SCREEN_COVER_SECONDS remaining), with the seconds
   *  left — the hub raises its in-app next card over
   *  YouTube's end screen. Re-arms if the family seeks back
   *  out of the final stretch. */
  onNearEnd?: (remainingSeconds: number) => void;
  /** TruVINE TV transport (Jason, Dec 28, 2026): visible
   *  rewind / play-pause / fast-forward buttons and a seek bar
   *  the D-pad can land on, plus the remote's own media keys
   *  (MediaFastForward / MediaRewind / MediaPlayPause — the
   *  Fire TV remote's ⏩ ⏪ ⏯ buttons). The YouTube iframe keeps
   *  its own controls too; these are OURS, in the parent page,
   *  so the remote can always reach them. */
  seekControls?: boolean;
  /** Tappable chapter markers under the transport (Jason,
   *  Dec 31, 2026). Only films with honest caption/description
   *  timestamps carry them. */
  chapters?: FilmChapter[];
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const endedRef = useRef(onEnded);
  useEffect(() => {
    endedRef.current = onEnded;
  }, [onEnded]);
  const nearEndRef = useRef(onNearEnd);
  useEffect(() => {
    nearEndRef.current = onNearEnd;
  }, [onNearEnd]);
  const nearEndFiredRef = useRef(false);
  const progressRef = useRef(onProgress);
  useEffect(() => {
    progressRef.current = onProgress;
  }, [onProgress]);
  const playerRef = useRef<YtPlayer | null>(null);
  const soundIdRef = useRef(`watch-${Math.random().toString(36).slice(2)}`);
  /* One sound only (Jason, Jan 1, 2027): starting a film
     silences every other player/media on the page — hero,
     shelf modal, details, previews, House Sound. */
  const claimSound = useCallback(() => {
    window.dispatchEvent(new CustomEvent("wogr:one-sound", { detail: soundIdRef.current }));
    document.querySelectorAll("audio,video").forEach((el) => { try { (el as HTMLMediaElement).pause(); } catch {} });
  }, []);
  useEffect(() => {
    const onOne = (e: Event) => {
      if ((e as CustomEvent).detail !== soundIdRef.current) {
        try { playerRef.current?.pauseVideo?.(); } catch {}
        setPlaying(false);
      }
    };
    window.addEventListener("wogr:one-sound", onOne);
    return () => window.removeEventListener("wogr:one-sound", onOne);
  }, []);
  const [position, setPosition] = useState(startSeconds ?? 0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(autoplay);
  const [ended, setEnded] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const pendingRef = useRef<{ target: number; at: number } | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playBtnRef = useRef<HTMLButtonElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [buffered, setBuffered] = useState(0);
  const [rate, setRate] = useState(1);
  const [volume, setVolume] = useState(100);
  const [muted, setMuted] = useState(false);
  /* Mobile calm (Jason, Jan 1, 2027): controls cover the film
     on phones. They auto-hide after ~3s of playback on touch /
     small screens and return on tap; the couch (tv-mode, big
     screen, remote) keeps them standing. Paused always shows. */
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const autoHideWanted = useCallback(() => {
    if (typeof window === "undefined") return false;
    if (document.documentElement.classList.contains("tv-mode")) return false;
    return window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  }, []);
  const [calmUi, setCalmUi] = useState(false);
  useEffect(() => {
    const sync = () => setCalmUi(autoHideWanted());
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [autoHideWanted]);
  const playingRef = useRef(playing);
  useEffect(() => { playingRef.current = playing; }, [playing]);
  const showControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (playingRef.current && autoHideWanted()) {
      hideTimer.current = setTimeout(() => setControlsVisible(false), 3000);
    }
  }, [autoHideWanted]);
  useEffect(() => {
    if (!seekControls) return;
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (playing && autoHideWanted()) {
      hideTimer.current = setTimeout(() => setControlsVisible(false), 3000);
    } else {
      setControlsVisible(true);
    }
    return () => { if (hideTimer.current) clearTimeout(hideTimer.current); };
  }, [playing, seekControls, autoHideWanted, controlsVisible]);
  /* Hidden controls leave the tab order / accessibility tree
     (inert), so nobody tabs onto invisible buttons. Keyboard
     transport still works and re-shows the bar. */
  useEffect(() => {
    const el = controlsRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (el) el.inert = !controlsVisible;
  }, [controlsVisible]);
  useEffect(() => {
    const sync = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const showFeedback = useCallback((text: string) => {
    setFeedback(text);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 2200);
  }, []);

  const seekTo = useCallback((target: number, label?: string) => {
    const player = playerRef.current;
    if (!player?.seekTo) return;
    const dur = player.getDuration?.() ?? 0;
    const clamped = seekTarget(target, 0, dur);
    pendingRef.current = { target: clamped, at: Date.now() };
    try { player.seekTo(clamped, true); } catch { return; }
    setPosition(clamped);
    if (dur > 0) { setDuration(dur); progressRef.current?.(clamped, dur); }
    showFeedback(label ?? formatClock(clamped));
  }, [showFeedback]);

  const seekBy = useCallback((delta: number) => {
    const player = playerRef.current;
    if (!player?.seekTo) return;
    const pending = pendingRef.current;
    const base = pending && Date.now() - pending.at < 3000
      ? pending.target
      : (player.getCurrentTime?.() ?? position);
    const dur = player.getDuration?.() ?? duration;
    const target = seekTarget(base, delta, dur);
    seekTo(target, `${delta > 0 ? "⏩" : "⏪"} ${delta > 0 ? "+" : "−"}${Math.abs(delta)}s · ${formatClock(target)}`);
  }, [duration, position, seekTo]);

  /* Our own fullscreen door (Jason, Dec 29, 2026: the
   * widescreen/fullscreen button inside the app/Jesus TV did
   * nothing). Root cause: our transport gradient covered the
   * bottom of the iframe, exactly where YouTube's own
   * fullscreen button sits, so the tap landed on our bar.
   * Two fixes stand together: the transport veil is now
   * pointer-events-none except its real controls (taps fall
   * through to YouTube's controls), AND this button takes the
   * whole player fullscreen ourselves, so widescreen always
   * has a door that answers — including in the final stretch,
   * when the end-screen shield covers the iframe. */
  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      const box = containerRef.current as
        | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
        | null;
      if (box?.requestFullscreen) {
        await box.requestFullscreen();
        return;
      }
      if (box?.webkitRequestFullscreen) {
        await box.webkitRequestFullscreen();
        return;
      }
      const iframe = playerRef.current?.getIframe() as
        | (HTMLIFrameElement & { webkitRequestFullscreen?: () => Promise<void> | void })
        | undefined;
      if (iframe?.requestFullscreen) await iframe.requestFullscreen();
      else if (iframe?.webkitRequestFullscreen) await iframe.webkitRequestFullscreen();
      else showFeedback("⛶ Fullscreen lives in the player's own controls");
    } catch {
      showFeedback("⛶ Tap the player's fullscreen corner");
    }
  }, [showFeedback]);

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    const state = player.getPlayerState?.();
    if (state === 1 || (state === undefined && playing)) {
      player.pauseVideo?.(); setPlaying(false); showFeedback("⏸ Paused");
    } else {
      claimSound(); player.playVideo?.(); setPlaying(true); showFeedback("▶ Playing");
    }
  }, [playing, showFeedback, claimSound]);

  const chooseRate = useCallback((r: number) => {
    try { playerRef.current?.setPlaybackRate?.(r); } catch { /* embed may refuse */ }
    setRate(r);
    showFeedback(`Speed ${r}×`);
  }, [showFeedback]);

  const chooseVolume = useCallback((v: number) => {
    const clamped = Math.min(100, Math.max(0, Math.round(v)));
    try {
      playerRef.current?.setVolume?.(clamped);
      if (clamped > 0) playerRef.current?.unMute?.();
    } catch { /* embed may refuse */ }
    setVolume(clamped);
    if (clamped > 0) setMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    try {
      if (muted) { player?.unMute?.(); setMuted(false); showFeedback("🔊 Sound on"); }
      else { player?.mute?.(); setMuted(true); showFeedback("🔇 Muted"); }
    } catch { /* embed may refuse */ }
  }, [muted, showFeedback]);

  /* The remote's media keys + keyboard transport, while this
   * player stands open. Capture phase, so the hub's spatial
   * nav never also moves the gold ring on the same press;
   * TvRemoteNav likewise leaves media keys to us when seek
   * controls are on screen. Arrows stay spatial (they move
   * between Rewind / Play / Forward / the seek bar), except
   * on the seek bar itself, where Left/Right scrub natively. */
  useEffect(() => {
    if (!seekControls) return;
    const onKey = (e: KeyboardEvent) => {
      showControls();
      const target = e.target as HTMLElement | null;
      const typing = !!target && (target.tagName === "TEXTAREA" || target.isContentEditable ||
        (target.tagName === "INPUT" && (target as HTMLInputElement).type !== "range"));
      if (typing) return;
      const onControl = !!target && ["BUTTON", "A", "SELECT"].includes(target.tagName);
      if ((e.key === " " && !onControl) || e.key === "k" || e.key === "K") {
        e.preventDefault(); e.stopPropagation(); togglePlay();
      } else if (e.key === "ArrowRight" && target?.tagName !== "INPUT") {
        // YouTube-style: Left/Right seek 10s inside the player;
        // Up/Down still move the gold ring between controls.
        e.preventDefault(); e.stopPropagation(); seekBy(10);
      } else if (e.key === "ArrowLeft" && target?.tagName !== "INPUT") {
        e.preventDefault(); e.stopPropagation(); seekBy(-10);
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault(); e.stopPropagation(); toggleMute();
      } else if (/^[0-9]$/.test(e.key)) {
        const dur = playerRef.current?.getDuration?.() ?? duration;
        if (dur > 0) { e.preventDefault(); e.stopPropagation(); seekTo((dur * Number(e.key)) / 10); }
      } else if (e.key === "MediaFastForward" || e.key === "l" || e.key === ".") {
        e.preventDefault(); e.stopPropagation(); seekBy(SEEK_STEP_SECONDS);
      } else if (e.key === "MediaRewind" || e.key === "j" || e.key === ",") {
        e.preventDefault(); e.stopPropagation(); seekBy(-SEEK_STEP_SECONDS);
      } else if (["MediaPlayPause", "MediaPlay", "MediaPause"].includes(e.key)) {
        e.preventDefault(); e.stopPropagation(); togglePlay();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault(); e.stopPropagation(); void toggleFullscreen();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [seekControls, seekBy, seekTo, togglePlay, toggleFullscreen, toggleMute, duration, showControls]);

  /* Land the gold ring on Play/Pause when the film opens on a
   * TV, so Left/Right reach Rewind/Fast-forward at once and OK
   * pauses. Phones keep their focus where it was. */
  useEffect(() => {
    if (!seekControls) return;
    if (document.documentElement.classList.contains("tv-mode")) {
      const t = setTimeout(() => playBtnRef.current?.focus({ preventScroll: true }), 60);
      return () => clearTimeout(t);
    }
  }, [seekControls, videoId]);

  useEffect(() => {
    let player: YtPlayer | null = null;
    let mount: HTMLDivElement | null = null;
    let cancelled = false;
    let progressTimer: ReturnType<typeof setInterval> | null = null;
    const reportProgress = () => {
      try {
        const pos = player?.getCurrentTime?.();
        const dur = player?.getDuration?.();
        if (typeof pos === "number" && typeof dur === "number" && dur > 0) {
          progressRef.current?.(pos, dur);
          const remaining = dur - pos;
          if (remaining > END_SCREEN_SHIELD_SECONDS) nearEndFiredRef.current = false;
          if (
            seekControls && !nearEndFiredRef.current &&
            remaining <= END_SCREEN_COVER_SECONDS && remaining > 0.5
          ) {
            nearEndFiredRef.current = true;
            nearEndRef.current?.(remaining);
          }
          if (seekControls) {
            // Don't fight a just-pressed seek: the pending
            // target stands until the player catches up.
            const pending = pendingRef.current;
            if (!pending || Date.now() - pending.at > 3000 || Math.abs(pos - pending.target) < 2) {
              setPosition(pos);
            }
            setDuration(dur);
            try {
              const frac = player?.getVideoLoadedFraction?.();
              if (typeof frac === "number") setBuffered(Math.min(1, Math.max(0, frac)));
              const r = player?.getPlaybackRate?.();
              if (typeof r === "number" && r > 0) setRate(r);
              const v = player?.getVolume?.();
              if (typeof v === "number") setVolume(v);
              const m = player?.isMuted?.();
              if (typeof m === "boolean") setMuted(m);
            } catch { /* bar extras are a kindness */ }
          }
        }
      } catch { /* progress is a kindness, never a break */ }
    };
    loadYouTubeApi().then(() => {
      if (cancelled || !hostRef.current) return;
      const w = window as unknown as {
        YT: {
          Player: new (
            el: HTMLElement,
            opts: Record<string, unknown>
          ) => YtPlayer;
          PlayerState: { PLAYING: number; ENDED: number };
        };
      };
      mount = document.createElement("div");
      mount.className = "h-full w-full";
      hostRef.current.appendChild(mount);
      player = new w.YT.Player(mount, {
        width: "100%",
        height: "100%",
        videoId,
        playerVars: {
          autoplay: autoplay ? 1 : 0,
          rel: 0,
          playsinline: 1,
          fs: 1,
          ...(startSeconds && startSeconds >= 15
            ? { start: Math.floor(startSeconds) }
            : {}),
        },
        events: {
          onReady: (e: { target: YtPlayer }) => {
            playerRef.current = e.target;
            reportProgress();
            if (seekControls && !progressTimer) {
              progressTimer = setInterval(reportProgress, 500);
            }
            // The API's iframe carries no title of its own; give
            // it the video's, so the player is named for everyone.
            try {
              const iframe = e.target.getIframe();
              iframe.title = title;
              // Explicit pixel-filling size (Jason, Dec 27, 2026):
              // width/height="100%" attributes alone left some TV
              // browsers with an unsized/black pop-out player that
              // only showed picture in fullscreen. Style it to
              // fill its aspect-ratio host, and grant the
              // permissions fullscreen/autoplay need.
              iframe.style.display = "block";
              iframe.style.width = "100%";
              iframe.style.height = "100%";
              iframe.style.border = "0";
              iframe.setAttribute(
                "allow",
                "accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
              );
              iframe.setAttribute("allowfullscreen", "true");
              if (autoplay) { claimSound(); e.target.playVideo?.(); }
            } catch {
              /* a title is a kindness, never a reason to break */
            }
          },
          onStateChange: (e: { data: number }) => {
            if (seekControls) {
              if (e.data === w.YT.PlayerState.PLAYING) { setPlaying(true); setEnded(false); }
              if (e.data === 2) setPlaying(false);
              if (e.data === w.YT.PlayerState.ENDED) { setPlaying(false); setEnded(true); }
            }
            if (e.data === w.YT.PlayerState.PLAYING) {
              claimSound();
              beatWatch(videoId);
              reportProgress();
              if (!progressTimer) {
                progressTimer = setInterval(reportProgress, seekControls ? 500 : 5000);
              }
            }
            // PAUSED (2) and ENDED both settle the resume point.
            if (e.data === 2 || e.data === w.YT.PlayerState.ENDED) {
              reportProgress();
            }
            if (e.data === w.YT.PlayerState.ENDED) endedRef.current?.();
          },
        },
      });
    });
    return () => {
      cancelled = true;
      reportProgress();
      if (progressTimer) clearInterval(progressTimer);
      if (playerRef.current === player) playerRef.current = null;
      player?.destroy();
      mount?.remove();
    };
    // startSeconds is deliberately NOT a dependency (Jason,
    // Dec 28, 2026: every non-hero film stopped around 15s and
    // Continue Watching never passed its resume point). The
    // shelf card feeds the LIVE saved position back in as
    // startSeconds, so depending on it recreated the player on
    // every progress report — playback pinned itself at the
    // 15s resume threshold, or at the stored resume point.
    // The start point is read once, when the player for this
    // video is created; later values are progress, not orders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId, title, autoplay, seekControls, claimSound]);

  if (!seekControls) {
    return <div ref={hostRef} className="block h-full min-h-px w-full" />;
  }
  const btn =
    "pointer-events-auto flex min-h-[44px] cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full bg-black/65 px-3.5 text-sm font-bold text-cream-100 ring-1 ring-cream-100/35 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 sm:min-h-[52px] sm:gap-2 sm:px-5 sm:text-lg";
  return (
    <div ref={containerRef} data-tv-player-box="true" className="relative block h-full min-h-px w-full bg-black [&:fullscreen]:h-full [&:fullscreen]:w-full">
      <div ref={hostRef} className="block h-full min-h-px w-full" />
      {duration > 0 && (ended || duration - position <= END_SCREEN_SHIELD_SECONDS) && (
        /* Click shield over YouTube's end screen: the final
           stretch (and the ended suggestions) can never carry
           a press out to YouTube. Our transport bar and the
           hub's next card sit above it. */
        <div data-tv-yt-endscreen-shield="true" aria-hidden="true"
          className="absolute inset-0 z-10 cursor-default"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }} />
      )}
      {seekControls && !controlsVisible && playing && (
        /* First tap on a playing film brings OUR controls back
           (the iframe would swallow the tap otherwise); the
           next tap reaches the film itself. */
        <button type="button" data-tv-show-controls="true"
          aria-label={`Show video controls — ${title}`}
          onPointerDown={showControls} onClick={showControls}
          className="absolute inset-0 z-10 cursor-pointer touch-manipulation bg-transparent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-gold-300" />
      )}
      {seekControls && (!playing || (calmUi && controlsVisible)) && (
        /* Center play / skip: only while paused or just tapped
           (controls showing) — never sitting over a playing
           film once the bar has faded (Jason, Jan 1, 2027). */
        <div data-tv-center-controls="true" className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-4 sm:gap-8">
          <button type="button" data-tv-center-back="true"
            aria-label={`Rewind ${SEEK_STEP_SECONDS} seconds — ${title}`}
            onClick={() => { showControls(); seekBy(-SEEK_STEP_SECONDS); }}
            className="pointer-events-auto flex h-14 w-14 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-black/55 text-xl font-bold text-cream-100 ring-1 ring-cream-100/35 backdrop-blur-sm transition-colors motion-reduce:transition-none hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 sm:h-20 sm:w-20 sm:text-3xl">
            <span aria-hidden="true">⏪</span>
          </button>
          <button type="button" data-tv-center-play="true"
            aria-label={`${playing ? "Pause" : "Play"} — ${title}`}
            onClick={() => { showControls(); togglePlay(); }}
            className="pointer-events-auto flex h-[72px] w-[72px] cursor-pointer touch-manipulation items-center justify-center rounded-full bg-black/60 text-3xl font-bold text-cream-100 ring-1 ring-gold-300/50 backdrop-blur-sm transition-colors motion-reduce:transition-none hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 sm:h-24 sm:w-24 sm:text-5xl">
            <span aria-hidden="true">{playing ? "⏸" : "▶"}</span>
          </button>
          <button type="button" data-tv-center-forward="true"
            aria-label={`Fast forward ${SEEK_STEP_SECONDS} seconds — ${title}`}
            onClick={() => { showControls(); seekBy(SEEK_STEP_SECONDS); }}
            className="pointer-events-auto flex h-14 w-14 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-black/55 text-xl font-bold text-cream-100 ring-1 ring-cream-100/35 backdrop-blur-sm transition-colors motion-reduce:transition-none hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 sm:h-20 sm:w-20 sm:text-3xl">
            <span aria-hidden="true">⏩</span>
          </button>
        </div>
      )}
      {feedback && (
        <div data-tv-seek-feedback="true" aria-live="polite"
          className="pointer-events-none absolute left-1/2 top-[16%] z-20 -translate-x-1/2 rounded-full bg-black/75 px-6 py-3 text-2xl font-bold text-cream-100 ring-1 ring-gold-300/50">
          {feedback}
        </div>
      )}
      {(
        /* pointer-events-none veil (Dec 29, 2026): only the real
           controls below take taps; the empty gradient lets taps
           fall through to YouTube's own bottom controls —
           fullscreen corner included — instead of swallowing
           them and doing nothing. */
        <div ref={controlsRef} data-tv-seek-controls="true" data-tv-controls-visible={controlsVisible ? "true" : "false"}
          onPointerDown={showControls} onFocus={showControls}
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-3 pb-2 pt-6 transition-opacity duration-300 motion-reduce:transition-none sm:px-6 sm:pb-3 sm:pt-10 ${controlsVisible ? "opacity-100" : "opacity-0"}`}>
          <div className="flex items-center gap-2 sm:gap-3">
            <span data-tv-seek-position="true" className="min-w-[2.6rem] text-right text-sm font-bold sm:min-w-[3.2rem] sm:text-base tabular-nums text-cream-100">
              {formatClock(position)}
            </span>
            <input
              type="range"
              data-tv-seek-bar="true" data-tv-buffered-fraction={buffered.toFixed(2)}
              aria-label={`Seek — ${title}`}
              min={0}
              max={Math.max(1, Math.floor(duration))}
              step={1}
              value={Math.min(Math.floor(position), Math.max(1, Math.floor(duration)))}
              onChange={(e) => seekTo(Number(e.currentTarget.value))}
              style={{ background: `linear-gradient(to right, #f0cd7e 0%, #f0cd7e ${duration > 0 ? (position / duration) * 100 : 0}%, rgba(255,244,214,0.45) ${duration > 0 ? (position / duration) * 100 : 0}%, rgba(255,244,214,0.45) ${buffered * 100}%, rgba(255,255,255,0.18) ${buffered * 100}%, rgba(255,255,255,0.18) 100%)` }}
              className="pointer-events-auto h-3 w-full cursor-pointer touch-manipulation appearance-none rounded-full accent-[#f0cd7e] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300"
            />
            <span data-tv-seek-remaining="true" aria-label={duration > 0 ? `${formatClock(Math.max(0, duration - position))} remaining` : undefined} className="min-w-[3.4rem] text-sm font-bold sm:min-w-[4.6rem] sm:text-base tabular-nums text-cream-100/85">
              {duration > 0 ? `-${formatClock(Math.max(0, duration - position))}` : "–:––"}
            </span>
          </div>
          {chapters && chapters.length > 0 && (
            <nav aria-label={`Chapters — ${title}`} data-tv-chapters="true" className="pointer-events-auto mt-2 flex flex-wrap items-center justify-center gap-2">
              {chapters.map((ch) => (
                <button key={`${ch.seconds}-${ch.label}`} type="button" data-tv-chapter={ch.seconds}
                  aria-label={`Go to ${ch.label} at ${formatClock(ch.seconds)} — ${title}`}
                  onClick={() => seekTo(ch.seconds, `${ch.label} · ${formatClock(ch.seconds)}`)}
                  className="min-h-[40px] cursor-pointer touch-manipulation rounded-full bg-black/65 px-3 text-sm sm:min-h-[48px] sm:px-4 sm:text-base font-semibold text-cream-100 ring-1 ring-gold-300/40 transition-colors motion-reduce:transition-none hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                  {formatClock(ch.seconds)} {ch.label}
                </button>
              ))}
            </nav>
          )}
          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 sm:mt-2 sm:gap-3">
            <button type="button" data-tv-seek-back="true"
              aria-label={`Rewind ${SEEK_STEP_SECONDS} seconds — ${title}`}
              onClick={() => seekBy(-SEEK_STEP_SECONDS)} className={btn}>
              <span aria-hidden="true">⏪</span> −{SEEK_STEP_SECONDS}s
            </button>
            <button ref={playBtnRef} type="button" data-tv-seek-play="true"
              aria-label={`${playing ? "Pause" : "Play"} — ${title}`}
              onClick={togglePlay} className={btn}>
              <span aria-hidden="true">{playing ? "⏸" : "▶"}</span> {playing ? "Pause" : "Play"}
            </button>
            <button type="button" data-tv-seek-forward="true"
              aria-label={`Fast forward ${SEEK_STEP_SECONDS} seconds — ${title}`}
              onClick={() => seekBy(SEEK_STEP_SECONDS)} className={btn}>
              +{SEEK_STEP_SECONDS}s <span aria-hidden="true">⏩</span>
            </button>
            <button type="button" data-tv-fullscreen="true"
              aria-label={`${isFullscreen ? "Exit fullscreen" : "Watch fullscreen widescreen"} — ${title}`}
              aria-pressed={isFullscreen}
              onClick={() => void toggleFullscreen()} className={btn}>
              <span aria-hidden="true">⛶</span> <span className="hidden sm:inline">{isFullscreen ? "Exit fullscreen" : "Fullscreen"}</span>
            </button>
            <span data-tv-speed-controls="true" role="group" aria-label={`Playback speed — ${title}`} className="pointer-events-auto flex items-center gap-1 rounded-full bg-black/65 p-1 ring-1 ring-cream-100/35">
              {PLAYBACK_RATES.map((r) => (
                <button key={r} type="button" data-tv-speed={r} aria-pressed={rate === r}
                  aria-label={`Play at ${r} times speed — ${title}`}
                  onClick={() => chooseRate(r)}
                  className={`min-h-[40px] min-w-[44px] sm:min-h-[44px] sm:min-w-[52px] cursor-pointer touch-manipulation rounded-full px-3 text-base font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 ${rate === r ? "bg-gold-300 text-vineyard-950" : "text-cream-100 hover:bg-gold-300 hover:text-vineyard-950"}`}>
                  {r}×
                </button>
              ))}
            </span>
            <span data-tv-volume-controls="true" className="pointer-events-auto flex items-center gap-2 rounded-full bg-black/65 py-1 pl-1 pr-4 ring-1 ring-cream-100/35">
              <button type="button" data-tv-mute="true" aria-pressed={muted}
                aria-label={`${muted ? "Unmute" : "Mute"} — ${title}`}
                onClick={toggleMute}
                className="flex min-h-[40px] min-w-[44px] cursor-pointer touch-manipulation items-center justify-center rounded-full text-base sm:min-h-[44px] sm:min-w-[52px] sm:text-lg font-bold text-cream-100 transition-colors motion-reduce:transition-none hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                <span aria-hidden="true">{muted || volume === 0 ? "🔇" : "🔊"}</span>
              </button>
              <input type="range" data-tv-volume-bar="true" aria-label={`Volume — ${title}`}
                min={0} max={100} step={5} value={muted ? 0 : volume}
                onChange={(e) => chooseVolume(Number(e.currentTarget.value))}
                className="hidden h-3 w-24 cursor-pointer sm:block touch-manipulation accent-[#f0cd7e] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300" />
            </span>
            <span aria-hidden="true" className="hidden text-sm font-semibold text-cream-100/75 lg:inline">
              Space play · ← → seek 10s · M mute · F fullscreen
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
