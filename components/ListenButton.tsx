"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Verse } from "@/lib/verses";
import { getBook } from "@/lib/bible-client";
import { beatListenStart, beatListenComplete, beatListenEnded, notePlayedSpan } from "@/lib/heartbeat";
import { useProgress } from "@/components/ProgressProvider";
import { narrationStart, narrationStop } from "@/lib/narration-bus";
import { ARROW_TOUR_KEY, askTeddyStartArrowTour } from "@/lib/arrow-tour";

interface Props {
  bookSlug: string;
  bookTitle: string;
  chapterNum: number;
  verses: Verse[];
  /** Reader's current Bible version id (ReaderView state). "ceb"
   * selects the Cebuano audio manifest; anything else (including
   * undefined) keeps the default English manifest exactly as before —
   * KJV readers therefore keep English audio. */
  version?: string;
  autoplay?: boolean;
  /** Reader pages: also show the floating Listen bar + Teddy helper. */
  floating?: boolean;
  /**
   * Read-only narration-end note for the parent (the chapter-end line).
   * Called with true when the narration finishes on its own, false when
   * playback starts or stops. It changes NO audio behavior — the warm
   * bed keeps looping after the Scripture ends, exactly as always.
   */
  onEndedChange?: (ended: boolean) => void;
}

/** Teddy helper "seen it" note — the reader's own browser only. */
const HELPER_KEY = "wogr_teddy_helper_v1";

type Status = "idle" | "playing" | "paused";

const VOICE_KEY = "wogr:tts-voice";
const RATE_KEY = "wogr:tts-rate";
const VOLUME_KEY = "wogr:volume";
const AMBIENT_KEY = "wogr:ambient";
const MANIFEST_URL = "/audio-manifest.json";
const CEB_MANIFEST_URL = "/audio-manifest-ceb.json";

/** Which audio manifest serves a reader version: Cebuano readers get
 * Cebuano Teddy recordings; every other version uses the default. */
function manifestUrlFor(version?: string): string {
  return version === "ceb" ? CEB_MANIFEST_URL : MANIFEST_URL;
}
/** Channel bed for all books (Jason 2026-10-18: the TruVINE video music bed, one bed across app + channel). */
function ambientUrlFor(slug: string): string {
  return "/audio/ambient-channel.mp3";
}
/** Channel bed sits well under narration without fighting it (house recipe). */
const AMBIENT_VOL = 0.12;

/** Named HTML entities the spoken-text decoder (in startTts) knows —
 *  the small set a scraped chapter file can plausibly carry. Numeric
 *  entities (&#039;, &#x27;) are handled arithmetically there. */
const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  ndash: "–",
  mdash: "—",
  hellip: "…",
};

/** Fetched once per manifest file, then reused for every chapter. */
const manifestPromises = new Map<string, Promise<Record<string, string>>>();
function loadManifest(url: string = MANIFEST_URL): Promise<Record<string, string>> {
  let p = manifestPromises.get(url);
  if (!p) {
    p = fetch(url, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
    manifestPromises.set(url, p);
  }
  return p;
}

const fmt = (s: number) => {
  if (!isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
};

/**
 * "Listen" — plays the chapter aloud.
 * If the chapter has an AI-narrated MP3 (see public/audio-manifest.json),
 * it streams that with play/pause + a scrub bar. Otherwise it falls back
 * to the device's built-in text-to-speech (free, offline-capable).
 * The gear opens voice + speed settings for TTS (choice is remembered).
 */
export default function ListenButton({
  bookSlug,
  bookTitle,
  chapterNum,
  verses,
  version = "web",
  autoplay = false,
  floating = false,
  onEndedChange,
}: Props) {
  const router = useRouter();
  const { touchListenedActivity } = useProgress();
  const [status, setStatus] = useState<Status>("idle");
  const [canListen, setCanListen] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState<string | null>(null);
  const [rate, setRate] = useState(1);
  // Narration volume (0–1, Jason's ask Nov 9, 2026): one stored value
  // drives the MP3 element, scales the ambient bed under it, and sets
  // the device-voice utterance volume. The ref mirrors the state so
  // the once-created audio elements and utterance builders always
  // read the current value.
  const [volume, setVolume] = useState(1);
  const volumeRef = useRef(1);
  const [showSettings, setShowSettings] = useState(false);
  const [mp3Url, setMp3Url] = useState<string | null | undefined>(undefined);
  // Plain-words note when the sound can't start (Oct 19 kindness pass)
  // — said out loud on the bar instead of failing in silence.
  const [notice, setNotice] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [ambientOn, setAmbientOn] = useState(true);
  // Mirror for the once-attached audio handlers (onended/onpause):
  // they must read the listener's CURRENT music choice, never the
  // render that created them, when they keep the bed sounding.
  const ambientOnRef = useRef(true);
  useEffect(() => {
    ambientOnRef.current = ambientOn;
  }, [ambientOn]);
  const session = useRef(0);
  // Bible Heartbeat: the audio element's handlers are attached once, so
  // they read the current chapter from this ref instead of stale props.
  const chapterRef = useRef({ bookSlug, chapterNum });
  useEffect(() => {
    chapterRef.current = { bookSlug, chapterNum };
  }, [bookSlug, chapterNum]);
  // The audio handlers are attached once, so the ended-note for the
  // parent is read from a ref too (same pattern as chapterRef).
  const endedRef = useRef(onEndedChange);
  useEffect(() => {
    endedRef.current = onEndedChange;
  }, [onEndedChange]);
  // House Sound ducking (dispatch only, Nov 30, 2026): while this
  // chapter is sounding — MP3 or device voice alike — announce it on
  // the narration bus so the house bed sits low under the Word, and
  // rises again when the reading pauses, stops, or ends. Every path
  // through this player funnels through `status`, so one effect
  // covers them all. This changes no audio behavior here.
  const listenBusId = useId();
  useEffect(() => {
    if (status === "playing") narrationStart(listenBusId);
    else narrationStop(listenBusId);
    return () => narrationStop(listenBusId);
  }, [status, listenBusId]);
  // The reader's own "heard today" activity (their device only):
  // the once-attached audio handlers read the touch through a ref,
  // and each chapter is touched at most once per mount — genuinely
  // played spans arrive constantly, and the day only needs one mark.
  const touchListenedRef = useRef(touchListenedActivity);
  useEffect(() => {
    touchListenedRef.current = touchListenedActivity;
  }, [touchListenedActivity]);
  const listenedTouchedRef = useRef<Set<string>>(new Set());
  const noteSpan = (
    slug: string,
    num: number,
    start: number,
    end: number,
    d: number
  ) => {
    notePlayedSpan(slug, num, start, end, d);
    if (end - start < 0.25) return; // same sliver rule as the heartbeat
    const key = `${slug}::${num}`;
    if (!listenedTouchedRef.current.has(key)) {
      listenedTouchedRef.current.add(key);
      touchListenedRef.current(slug, num - 1);
    }
  };
  const panelRef = useRef<HTMLDivElement>(null);
  // Mirror of `status` for the once-attached audio element handlers:
  // they must read the CURRENT status, never the render that created
  // them (same pattern as chapterRef / endedRef above).
  const statusRef = useRef<Status>("idle");
  useEffect(() => {
    statusRef.current = status;
  }, [status]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ambientRef = useRef<HTMLAudioElement | null>(null);
  // Bible Heartbeat "listened through": the stretch of the chapter
  // being genuinely played right now, tracked as one continuous
  // segment. The segment closes wherever the sound stops being
  // continuous (pause, seek, stop, end), and only closed segments are
  // fed to the heartbeat — so jumped-over seconds never enter the
  // count, while a stretch honestly re-listened sounds again as a new
  // segment and counts again. The segment carries its own chapter, so
  // a chapter switch credits the chapter that was actually playing.
  const segRef = useRef<{
    slug: string;
    num: number;
    start: number;
    lastPos: number;
    wall: number;
  } | null>(null);
  /** The end of the element's genuinely-played TimeRange that
   *  contains `pos` (within a small tolerance), or null when the
   *  browser reports no such range. The played ranges are the
   *  browser's own record of what actually sounded — they keep
   *  filling even while timeupdate callbacks are throttled or
   *  suspended on a locked/backgrounded phone (Oct 27, 2026 fix). */
  const playedRangeEndFor = (pos: number): number | null => {
    try {
      const played = audioRef.current?.played;
      if (!played || played.length === 0) return null;
      for (let i = 0; i < played.length; i++) {
        const s = played.start(i);
        const e = played.end(i);
        if (s - 0.5 <= pos && pos <= e + 0.05) return e;
      }
    } catch {
      /* ranges unavailable — callers fall back to prior behavior */
    }
    return null;
  };
  /** Reconcile the open segment with the played TimeRanges: if the
   *  sound genuinely continued past the last position a timeupdate
   *  callback managed to report (starved callbacks on a locked
   *  phone), extend the segment to the end of its own continuous
   *  played range and feed the grown stretch. A seek shows up as a
   *  DIFFERENT range, so jumped-over seconds still earn nothing. */
  const reconcileFromPlayed = () => {
    const seg = segRef.current;
    const a = audioRef.current;
    if (!seg || !a) return;
    const rangeEnd = playedRangeEndFor(seg.start);
    if (rangeEnd === null) return;
    const d = a.duration;
    if (!isFinite(d) || d <= 0) return;
    const end = Math.min(rangeEnd, d);
    if (end > seg.lastPos + 0.05) {
      seg.lastPos = end;
      seg.wall = Date.now() / 1000;
      if (end - seg.start >= 5) {
        noteSpan(seg.slug, seg.num, seg.start, end, d);
        seg.start = end;
      }
    }
  };
  const reconcileRef = useRef(reconcileFromPlayed);
  useEffect(() => {
    reconcileRef.current = reconcileFromPlayed;
  });
  /** Feed the open segment (up to `upto`) to the heartbeat; close it.
   *  `upto` is capped at the end of the segment's own played range
   *  when the browser reports one, so a playhead that was moved
   *  (seek) while callbacks were starved cannot pull the jumped-over
   *  gap into the count at flush time. */
  const flushSegment = (upto: number) => {
    const seg = segRef.current;
    if (!seg) return;
    // Bank any sounded time the callbacks starved first.
    reconcileFromPlayed();
    const still = segRef.current;
    if (!still) return;
    segRef.current = null;
    const d = audioRef.current?.duration;
    if (d && isFinite(d) && d > 0) {
      let end = Math.min(upto, d);
      const rangeEnd = playedRangeEndFor(still.start);
      if (rangeEnd !== null && end > rangeEnd + 0.5) {
        end = Math.min(rangeEnd, d);
      }
      // After a reconcile feed, still.start sits at the last banked
      // point; closing at the further of that or the capped end
      // keeps the final sounded stretch from being lost.
      end = Math.max(end, Math.min(still.lastPos, d));
      const cap = playedRangeEndFor(still.start);
      if (cap !== null && end > cap + 0.5) end = Math.min(cap, d);
      noteSpan(still.slug, still.num, still.start, end, d);
    }
  };
  const flushRef = useRef(flushSegment);
  useEffect(() => {
    flushRef.current = flushSegment;
  });
  // Locked/backgrounded phone: when the page hides mid-listen,
  // reconcile immediately from the played ranges, so the sounded
  // time is banked even if no further callback ever fires.
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "hidden") reconcileRef.current();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  // Teddy helper (floating mode): open state + the two ends of the
  // reader's path — the "Got it" button and the "New here?" link.
  const [helperOpen, setHelperOpen] = useState(false);
  const gotItRef = useRef<HTMLButtonElement>(null);
  const showHelperRef = useRef<HTMLButtonElement>(null);

  const dismissHelper = () => {
    try {
      localStorage.setItem(HELPER_KEY, "seen");
    } catch {
      /* storage unavailable — just close */
    }
    setHelperOpen(false);
    showHelperRef.current?.focus();
  };

  // The arrow tour's replay (Jason, Nov 11, 2026): Teddy's card
  // has had its say, and the homepage's five arrows are the other
  // half of "Teddy can show you" — so the pill's reader is offered
  // them too. Tapping re-arms the tour (clears its seen-note),
  // rings its bell, and comes home, where the tour takes its turn.
  const replayArrowTour = () => {
    try {
      localStorage.removeItem(ARROW_TOUR_KEY);
    } catch {
      /* storage unavailable — the tour simply won't re-arm */
    }
    askTeddyStartArrowTour();
    router.push("/");
  };

  const supported = () =>
    typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!supported()) return;
    setCanListen(true);
    try {
      setVoiceURI(localStorage.getItem(VOICE_KEY));
      const savedRate = parseFloat(localStorage.getItem(RATE_KEY) || "");
      if (savedRate >= 0.5 && savedRate <= 2) setRate(savedRate);
      const savedVol = parseFloat(localStorage.getItem(VOLUME_KEY) || "");
      if (savedVol >= 0 && savedVol <= 1) {
        setVolume(savedVol);
        volumeRef.current = savedVol;
      }
      const amb = localStorage.getItem(AMBIENT_KEY);
      if (amb === "off") setAmbientOn(false);
    } catch {
      /* ignore */
    }
    // Teddy helper: a first-time reader (no "seen it" note saved)
    // meets Grandpa Teddy's pointer to the Listen button.
    if (floating) {
      try {
        if (!localStorage.getItem(HELPER_KEY)) setHelperOpen(true);
      } catch {
        /* storage unavailable — don't auto-show */
      }
    }
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [floating]);

  // Look up an MP3 for this chapter; reset playback when the chapter changes.
  // Cebuano readers look in the Cebuano manifest; a missing key falls back
  // to the device-TTS UI, which reads the (Cebuano) verses it was given.
  useEffect(() => {
    const key = `${bookSlug}:${chapterNum}`;
    let live = true;
    stopAll();
    setMp3Url(undefined);
    loadManifest(manifestUrlFor(version)).then((m) => {
      if (live) setMp3Url(m[key] ?? null);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookSlug, chapterNum, verses, version]);

  // Autoplay when ?autoplay=1 (e.g. from the homepage "Start listening" button).
  // Browsers may block this without prior interaction — if so, the button
  // stays ready for the user to press manually.
  const autoplayed = useRef(false);
  useEffect(() => {
    if (!autoplay || autoplayed.current) return;
    if (typeof mp3Url !== "string" || !mp3Url) return;
    autoplayed.current = true;
    toggleMp3(mp3Url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, mp3Url]);

  // Tear down audio on unmount.
  useEffect(() => {
    return () => stopAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close settings on outside click / Escape.
  useEffect(() => {
    if (!showSettings) return;
    const onDown = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setShowSettings(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowSettings(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [showSettings]);

  // Volume changes land live: the narration element takes the new
  // value mid-playback, and the ambient bed scales with it so the
  // music never stays loud while Teddy drops.
  useEffect(() => {
    volumeRef.current = volume;
    if (audioRef.current) audioRef.current.volume = volume;
    if (ambientRef.current) ambientRef.current.volume = AMBIENT_VOL * volume;
  }, [volume]);

  // If House Sound is switched on mid-chapter, this player's ambient
  // bed steps aside at once (House Sound announces on this event).
  useEffect(() => {
    const onHouse = () => {
      try {
        if (localStorage.getItem("wogr:house-sound") === "on") ambientPause();
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("wogr:house-sound", onHouse);
    return () => window.removeEventListener("wogr:house-sound", onHouse);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chooseVolume = (v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    setVolume(clamped);
    try {
      localStorage.setItem(VOLUME_KEY, String(clamped));
    } catch {
      /* ignore */
    }
  };

  /* ---------------- Teddy helper (floating mode) ----------------
   * The first time a reader opens a chapter, Grandpa Teddy himself
   * points out the Listen button (the mount effect below checks the
   * "seen it" note). "Got it" is remembered only in the reader's own
   * browser; the "New here?" link brings him back anytime. */

  // Land keyboard readers on "Got it" so the card is easy to dismiss.
  useEffect(() => {
    if (helperOpen) gotItRef.current?.focus();
  }, [helperOpen]);

  // Escape closes the helper, like the settings panel.
  useEffect(() => {
    if (!helperOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissHelper();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [helperOpen]);

  const stopAll = () => {
    session.current += 1;
    // TTS listened-through state dies with the session (Oct 27,
    // 2026): the watchdog stops and no stale completion can fire.
    stopTtsWatchdog();
    ttsStateRef.current = null;
    // Close any open listened-through segment before teardown, so the
    // seconds already sounded are counted for their own chapter.
    flushRef.current(audioRef.current?.currentTime || 0);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const a = audioRef.current;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    audioRef.current = null;
    stopAmbient();
    // The phone's own media controls (lock screen, notification,
    // headset) let go too — a stopped chapter leaves nothing behind
    // for them to act on.
    clearMediaSession();
    setStatus("idle");
    setProgress(0);
    endedRef.current?.(false);
  };

  /** Release the phone's media-control surface (see the Media
   *  Session block below). Guarded and silent: it is a courtesy
   *  surface, and its absence must never break stopping. */
  const clearMediaSession = () => {
    try {
      if (typeof navigator === "undefined" || !("mediaSession" in navigator))
        return;
      const ms = navigator.mediaSession;
      ms.playbackState = "none";
      ms.metadata = null;
      for (const action of [
        "play",
        "pause",
        "stop",
        "seekto",
        "seekbackward",
        "seekforward",
      ] as const) {
        ms.setActionHandler(action, null);
      }
    } catch {
      /* media controls are a courtesy — never break stopping */
    }
  };

  /* ---------------- warm ambient bed ---------------- */

  /** A soft looping bed that plays under the narration. */
  const getAmbient = (): HTMLAudioElement => {
    let m = ambientRef.current;
    if (!m) {
      m = new Audio(ambientUrlFor(bookSlug));
      m.loop = true;
      m.volume = AMBIENT_VOL * volumeRef.current;
      m.preload = "auto";
      ambientRef.current = m;
    }
    return m;
  };

  const ambientPlay = () => {
    if (!ambientOnRef.current) return;
    // House Sound is the one bed when a listener has it on — this
    // player's own ambient steps aside so the two never double up.
    try {
      if (localStorage.getItem("wogr:house-sound") === "on") return;
    } catch {
      /* ignore */
    }
    try {
      const m = getAmbient();
      if (m.paused) m.play().catch(() => {});
    } catch {
      /* ignore */
    }
  };

  const ambientPause = () => {
    try {
      ambientRef.current?.pause();
    } catch {
      /* ignore */
    }
  };

  const stopAmbient = () => {
    const m = ambientRef.current;
    if (m) {
      try {
        m.pause();
        m.currentTime = 0;
      } catch {
        /* ignore */
      }
    }
  };

  const toggleAmbientPref = () => {
    const next = !ambientOn;
    setAmbientOn(next);
    ambientOnRef.current = next;
    try {
      localStorage.setItem(AMBIENT_KEY, next ? "on" : "off");
    } catch {
      /* ignore */
    }
    if (!next) ambientPause();
    else if (status === "playing") ambientPlay();
  };

  /* ---------------- MP3 path ---------------- */

  const getAudio = (url: string): HTMLAudioElement => {
    let a = audioRef.current;
    if (!a) {
      a = new Audio();
      a.preload = "metadata";
      a.volume = volumeRef.current;
      a.onloadedmetadata = () => setDuration(a!.duration || 0);
      a.ontimeupdate = () => {
        setProgress(a!.currentTime || 0);
        syncMsPosition(a!);
        // Bible Heartbeat "listened through": follow the playhead as
        // one continuous segment. While it advances at the speed of
        // real time it is genuinely sounding. A jump the clock cannot
        // explain is a seek — close the segment where the sound
        // stopped and start a new one where it resumes, so the
        // jumped-over passage earns nothing. Re-listening a stretch
        // sounds again as a new segment and counts again: repeats are
        // listening. At 80% truly played the chapter counts, without
        // demanding the track's very last second.
        const d = a!.duration;
        const now = a!.currentTime || 0;
        const wall = Date.now() / 1000;
        try {
          const { bookSlug: slug, chapterNum: num } = chapterRef.current;
          const seg = segRef.current;
          if (!seg || seg.slug !== slug || seg.num !== num) {
            segRef.current = { slug, num, start: now, lastPos: now, wall };
          } else if (now !== seg.lastPos) {
            const dPos = now - seg.lastPos;
            const dWall = wall - seg.wall;
            // Rate-aware (Oct 27, 2026 fix): the playhead honestly
            // advances at playbackRate × wall time. The old test
            // assumed 1×, so a listener at 1.75–2× had EVERY segment
            // misread as a seek and banked ~0 played time forever —
            // no listen-through ever registered. A real seek still
            // fails: its jump dwarfs even the rate-scaled allowance.
            const rate =
              a!.playbackRate && isFinite(a!.playbackRate) && a!.playbackRate > 0
                ? a!.playbackRate
                : 1;
            if (dPos > 0 && dPos <= dWall * rate * 1.5 + 1) {
              seg.lastPos = now;
              seg.wall = wall;
              // Feed long segments as they grow, so a tab closed
              // mid-chapter loses at most a few seconds of listening.
              if (now - seg.start >= 5 && isFinite(d) && d > 0) {
                noteSpan(slug, num, seg.start, now, d);
                seg.start = now;
              }
            } else {
              // Seek or jump: close at the last sounded position.
              if (isFinite(d) && d > 0) {
                noteSpan(seg.slug, seg.num, seg.start, seg.lastPos, d);
              }
              segRef.current = { slug, num, start: now, lastPos: now, wall };
            }
          } else {
            seg.wall = wall;
          }
        } catch {
          /* counting never breaks playback */
        }
      };
      a.onpause = () => {
        // The sound stopped here — close the segment where it stopped.
        flushRef.current(a!.currentTime || 0);
        // Keep the buttons honest (Dec 12, 2026): if the element was
        // paused from OUTSIDE this player — the phone's own media
        // controls, a headset, an interruption — the status follows
        // the sound, so the button never says "Pause" over silence
        // (tapping it then would pause a paused element and leave the
        // listener with no working control). Our own pause sets the
        // status first, so this only fires for outside pauses. The
        // audioRef guard keeps stopAll's teardown pause (which nulls
        // the ref) from resurrecting a "paused" state over "idle".
        // The ended guard (Jason, Dec 27, 2026 — an Enoch chapter's
        // bed stopped at the end): some browsers fire pause as the
        // track reaches its natural end. That is not an outside
        // pause; onended owns it, and the bed must keep playing.
        if (
          audioRef.current === a &&
          statusRef.current === "playing" &&
          !a!.ended
        ) {
          ambientPause();
          setStatus("paused");
        }
      };
      a.onplaying = () => {
        // The mirror image: an outside resume (media controls again)
        // while our status still says paused — follow the sound.
        if (audioRef.current === a && statusRef.current === "paused") {
          ambientPlay();
          setStatus("playing");
        }
      };
      a.onended = () => {
        setStatus("idle");
        setProgress(0);
        // Close the final segment, then let the heartbeat release any
        // crossing the played time reached. The end itself adds
        // nothing — repeats and thresholds are the played-time rule.
        flushRef.current(a!.currentTime || 0);
        beatListenEnded(
          chapterRef.current.bookSlug,
          chapterRef.current.chapterNum,
          a!.duration || 0
        );
        // Read-only note for the chapter-end line. The bed keeps
        // looping after the Scripture ends (Jason's beloved
        // behavior, Dec 27, 2026: an Enoch chapter's bed stopped
        // where the rest of the app's kept playing). Say so out
        // loud instead of assuming it survived: ambientPlay is a
        // no-op while the bed already sounds, steps aside for
        // House Sound, and honors the music-off choice — so this
        // only ever revives a bed the end itself silenced.
        ambientPlay();
        endedRef.current?.(true);
      };
      audioRef.current = a;
    }
    if (a.src !== url) {
      a.src = url;
      setProgress(0);
      setDuration(0);
    }
    return a;
  };

  const toggleMp3 = (url: string) => {
    const a = getAudio(url);
    if (status === "idle") {
      setNotice(null);
      a.play().catch(() => {
        setStatus("idle");
        setNotice(
          "The reading couldn't start just now. Check your sound is turned up, then tap Listen again."
        );
      });
      ambientPlay();
      setStatus("playing");
      endedRef.current?.(false);
      beatListenStart(bookSlug, chapterNum);
    } else if (status === "playing") {
      a.pause();
      ambientPause();
      setStatus("paused");
    } else {
      a.play().catch(() => {});
      ambientPlay();
      setStatus("playing");
    }
  };

  const seekMp3 = (to: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = Math.min(Math.max(0, to), a.duration || to);
    setProgress(a.currentTime);
    syncMsPosition(a);
  };

  /* ---------------- the phone's own media controls ----------------
   * Media Session (Dec 12, 2026): while a chapter sounds, the phone
   * itself offers the controls — lock screen, notification shade,
   * headset buttons. Without this the listener truly had NO control
   * once the screen slept or they stepped away from the page: the
   * only buttons lived on a web page they could no longer see. The
   * handlers call this player's own toggle / stop / seek (through a
   * ref, so they never act on a stale render), and the position
   * state below keeps the phone's own scrub bar honest. MP3 path
   * only — the device-voice fallback has no seekable element. */
  const msPosSecRef = useRef(-1);
  const syncMsPosition = (a: HTMLAudioElement) => {
    try {
      if (typeof navigator === "undefined" || !("mediaSession" in navigator))
        return;
      const d = a.duration;
      if (!isFinite(d) || d <= 0) return;
      const sec = Math.floor(a.currentTime);
      if (sec === msPosSecRef.current) return; // once a second is plenty
      msPosSecRef.current = sec;
      navigator.mediaSession.setPositionState({
        duration: d,
        position: Math.min(Math.max(0, a.currentTime), d),
        playbackRate: a.playbackRate && a.playbackRate > 0 ? a.playbackRate : 1,
      });
    } catch {
      /* position state is a courtesy — never break playback */
    }
  };
  /** The control surface the Media Session handlers act through —
   *  refreshed every render so the phone's buttons always reach the
   *  current chapter's player. */
  const mediaCtlRef = useRef<{
    toggle: () => void;
    stop: () => void;
    seekBy: (delta: number) => void;
  }>({ toggle: () => {}, stop: () => {}, seekBy: () => {} });

  /* ---------------- TTS fallback path ---------------- */

  // "Listened through" on the TTS path (Oct 27, 2026 fix). The old
  // rule hung the whole chapter's completion on the LAST utterance's
  // onend alone; Android speechSynthesis drops that signal often
  // enough (long queues, pause/resume, screen lock) that whole
  // chapters Jason heard end-to-end banked nothing. Now every
  // utterance's completion is counted AS IT ARRIVES, and a watchdog
  // falls back to the queue having drained. Both routes fire through
  // the same session-guarded, fire-once completion below.
  const ttsStateRef = useRef<{
    session: number;
    total: number;
    done: number;
    fired: boolean;
    active: boolean;
    sawActivity: boolean;
    /** True once any utterance's onstart has fired this session —
     *  the failed-start guard's proof that speech truly began
     *  (Dec 16, 2026). */
    started: boolean;
    /** Watchdog ticks (800 ms each) since this session started —
     *  the drain fallback's startup grace, counted in ticks so no
     *  clock read is needed here. */
    ticks: number;
  } | null>(null);
  const ttsWatchdogRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopTtsWatchdog = () => {
    if (ttsWatchdogRef.current) {
      clearInterval(ttsWatchdogRef.current);
      ttsWatchdogRef.current = null;
    }
  };
  const fireTtsComplete = (mySession: number) => {
    const st = ttsStateRef.current;
    if (!st || st.session !== mySession || st.fired) return;
    if (session.current !== mySession) return; // stale session guard
    st.fired = true;
    st.active = false;
    stopTtsWatchdog();
    setStatus("idle");
    beatListenComplete(bookSlug, chapterNum);
    // Same chapter-end bed as the MP3 path: keep it playing.
    ambientPlay();
    endedRef.current?.(true);
  };
  /** A start that never sounds (Dec 16, 2026 — Jeremiah 24/25 flag):
   *  the device-voice fallback could fail in total silence while the
   *  button claimed "playing" — errors had no handler, and nothing
   *  confirmed speech had begun. A failed start now ends honestly:
   *  the queue is cleared, the player returns to idle, and the same
   *  kindness note the recording path uses says what happened, out
   *  loud on the bar, so the reader can simply tap Listen again.
   *  Fire-once per session, like completion. */
  const failTtsStart = (mySession: number) => {
    const st = ttsStateRef.current;
    if (!st || st.session !== mySession || st.fired) return;
    if (session.current !== mySession) return; // stale session guard
    st.fired = true;
    st.active = false;
    stopTtsWatchdog();
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* the failure is already being surfaced — never throw here */
    }
    setStatus("idle");
    setNotice(
      "The reading couldn't start just now. Check your sound is turned up, then tap Listen again."
    );
  };
  const startTtsWatchdog = (mySession: number) => {
    stopTtsWatchdog();
    ttsWatchdogRef.current = setInterval(() => {
      const st = ttsStateRef.current;
      // A stopped / superseded / already-fired session ends the watch.
      if (!st || st.session !== mySession || st.fired || session.current !== mySession) {
        stopTtsWatchdog();
        return;
      }
      if (!st.active) return; // paused — the queue is held, not drained
      st.ticks += 1;
      // Failed-start guard (Dec 16, 2026): ticks are 800 ms, so by
      // the third tick ~2.4 s have passed since the start — if no
      // utterance has actually begun sounding by then, the start
      // failed (a queue swallowed by the cancel, a synthesizer left
      // paused, an engine with no usable voice). Declare it and
      // return to idle instead of showing "playing" over silence.
      if (!st.started && st.ticks >= 3) {
        failTtsStart(mySession);
        return;
      }
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        st.sawActivity = true;
        return;
      }
      // Queue drained: nothing speaking, nothing pending. Count it
      // as the chapter spoken through ONLY when this session truly
      // ran (utterances were seen speaking, or completions arrived)
      // and the drain is not just the startup instant before the
      // first utterance kicked in (two ticks ≈ 1.6 s of grace).
      const ran = st.sawActivity || st.done > 0;
      const settled = st.ticks >= 2;
      if (ran && settled) fireTtsComplete(mySession);
    }, 800);
  };

  const english = voices.filter((v) => v.lang?.startsWith("en"));

  /** Default: prefer a male English voice. Takes the list to pick
   *  from — the render's English voices normally, or a freshly
   *  loaded list when a start had to wait for voiceschanged
   *  (Dec 16, 2026). */
  const defaultVoice = (
    list: SpeechSynthesisVoice[] = english
  ): SpeechSynthesisVoice | null => {
    if (!list.length) return null;
    const maleHints = [
      "david",
      "daniel",
      "james",
      "mark",
      "aaron",
      "fred",
      "thomas",
      "george",
      "alex",
      "guy",
      "christopher",
      "male",
    ];
    const lowered = (v: SpeechSynthesisVoice) => v.name.toLowerCase();
    return (
      list.find((v) => maleHints.some((h) => lowered(v).includes(h))) ??
      list.find(
        (v) =>
          !/female|samantha|zira|jenny|aria|michelle|emma|olivia|karen|tessa|serena|veena|jane/i.test(
            v.name
          )
      ) ??
      list[0]
    );
  };

  const activeVoice =
    english.find((v) => v.voiceURI === voiceURI) ?? defaultVoice();

  const chooseVoice = (uri: string) => {
    setVoiceURI(uri);
    try {
      localStorage.setItem(VOICE_KEY, uri);
    } catch {
      /* ignore */
    }
  };

  const chooseRate = (r: number) => {
    setRate(r);
    try {
      localStorage.setItem(RATE_KEY, String(r));
    } catch {
      /* ignore */
    }
  };

  /** Spoken text must never carry literal HTML entities (Dec 20,
   *  2026 — Jasher 2). The Book of Jasher's scraped text holds
   *  "&#039;" for an apostrophe — 526 times across 80 of its 91
   *  chapters; every other book's file carries the real characters.
   *  Fed raw to the device voice, an entity-bearing utterance is
   *  refused by the phone's speech engine, and the failed-start
   *  guard then ends the whole reading with the couldn't-start note
   *  — the chapter "will not play at all", however often the reader
   *  taps Listen, while clean chapters on the same phone speak
   *  fine. Decode entities in the SPOKEN parts only; the reading
   *  surface keeps the text exactly as it stands. */
  const decodeEntities = (text: string): string =>
    text.replace(
      /&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g,
      (whole, body: string) => {
        if (body.startsWith("#")) {
          const isHex = body[1] === "x" || body[1] === "X";
          const code = parseInt(body.slice(isHex ? 2 : 1), isHex ? 16 : 10);
          return Number.isFinite(code) && code > 0
            ? String.fromCodePoint(code)
            : whole;
        }
        return NAMED_ENTITIES[body] ?? whole;
      }
    );

  const startTts = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    // A synthesizer left paused by an interruption (a call, a
    // notification, an earlier pause) swallows a fresh queue whole
    // while the button claims "playing" — resume first, so the new
    // reading can actually sound (Dec 16, 2026, Jeremiah 24/25 flag).
    synth.resume();
    session.current += 1;
    const mySession = session.current;
    setNotice(null);
    const parts = [decodeEntities(`${bookTitle}, chapter ${chapterNum}.`)];
    for (const v of verses) {
      const t = decodeEntities(v.text).trim();
      if (t) parts.push(t);
    }
    // The enqueue itself is deferred past the cancel above (see the
    // bottom of this function) and runs under this session guard.
    const enqueue = (voice: SpeechSynthesisVoice | null) => {
      if (session.current !== mySession) return; // superseded waiting
      // Count completions as they arrive (Oct 27, 2026 fix): EVERY
      // utterance reports, and the chapter completes when the count
      // reaches the final part under this session — no dependence on
      // one fragile last-callback. If the platform drops end signals
      // altogether, the watchdog's queue-drain fallback fires instead.
      stopTtsWatchdog();
      ttsStateRef.current = {
        session: mySession,
        total: parts.length,
        done: 0,
        fired: false,
        active: true,
        sawActivity: false,
        started: false,
        ticks: 0,
      };
      parts.forEach((text) => {
        const u = new SpeechSynthesisUtterance(text);
        if (voice) u.voice = voice;
        u.rate = rate;
        // Jason's standing preference (Oct 22, 2026): the device-voice
        // fallback should sound like a man. Many phones (esp. Android)
        // offer only unnamed voices the name-hints above can't sort, so
        // the narration is also deepened toward a man's register.
        u.pitch = 0.8;
        u.volume = volumeRef.current;
        u.onstart = () => {
          const st = ttsStateRef.current;
          if (st && st.session === mySession) {
            st.sawActivity = true;
            st.started = true;
          }
        };
        u.onend = () => {
          const st = ttsStateRef.current;
          if (!st || st.session !== mySession) return;
          if (session.current !== mySession) return; // stale session
          st.done += 1;
          if (st.done >= st.total) fireTtsComplete(mySession);
        };
        // Until Dec 16, 2026 no utterance carried an error handler,
        // so an Android TTS refusal died invisibly — no sound, no
        // message, a button claiming "playing". The first real
        // error of a session now ends it honestly. "canceled" /
        // "interrupted" are our own stops and supersedes, not
        // failures, and they arrive under a dead session anyway.
        u.onerror = (e) => {
          if (e.error === "canceled" || e.error === "interrupted") return;
          failTtsStart(mySession);
        };
        synth.speak(u);
      });
      startTtsWatchdog(mySession);
      ambientPlay();
      setStatus("playing");
      endedRef.current?.(false);
      beatListenStart(bookSlug, chapterNum);
    };
    // Chrome/Android can discard a queue enqueued in the same task
    // as the cancel() above — give the cancel a beat (50 ms) to land
    // before the first utterance is queued (Dec 16, 2026).
    const begin = (voice: SpeechSynthesisVoice | null) => {
      window.setTimeout(() => enqueue(voice), 50);
    };
    if (synth.getVoices().length === 0) {
      // Android often reports no voices at all until voiceschanged
      // fires; utterances sent voiceless can fail silently on
      // devices whose engine has no usable default. Wait for the
      // list once — up to ~1 s — then pick from what arrived
      // (falling back to voiceless, as before, if none ever do).
      let waited = false;
      const proceed = () => {
        if (waited) return;
        waited = true;
        synth.removeEventListener("voiceschanged", proceed);
        const fresh = synth
          .getVoices()
          .filter((v) => v.lang?.startsWith("en"));
        const picked =
          fresh.find((v) => v.voiceURI === voiceURI) ??
          defaultVoice(fresh) ??
          activeVoice;
        begin(picked);
      };
      synth.addEventListener("voiceschanged", proceed);
      window.setTimeout(proceed, 1000);
    } else {
      begin(activeVoice);
    }
  };

  const toggleTts = () => {
    const synth = window.speechSynthesis;
    if (status === "idle") startTts();
    else if (status === "playing") {
      synth.pause();
      // The queue is HELD while paused, not drained — the watchdog
      // must not mistake a pause for the chapter's end.
      if (ttsStateRef.current) ttsStateRef.current.active = false;
      ambientPause();
      setStatus("paused");
    } else {
      synth.resume();
      if (ttsStateRef.current) ttsStateRef.current.active = true;
      ambientPlay();
      setStatus("playing");
    }
  };

  /* ---------------- render ---------------- */

  // MP3 mode only when the manifest actually has this chapter; while the
  // manifest is still loading (undefined) we fall through to the TTS UI
  // so the button is never missing. If TTS is unsupported and there's no
  // MP3, render nothing (previous behavior).
  const useMp3 = typeof mp3Url === "string";

  const toggle = () => (useMp3 ? toggleMp3(mp3Url as string) : toggleTts());

  // Keep the phone's media controls aimed at this chapter's player.
  // (Declared above the early return below — hooks must run on every
  // render, in the same order, even while the manifest is loading.)
  useEffect(() => {
    mediaCtlRef.current = {
      toggle,
      stop: stopAll,
      seekBy: (delta: number) => {
        const a = audioRef.current;
        if (a) seekMp3((a.currentTime || 0) + delta);
      },
    };
  });

  // Publish the chapter to the phone's media controls while it is
  // the sounding (or paused) chapter; stopAll clears the surface.
  useEffect(() => {
    if (!useMp3 || status === "idle") return;
    if (typeof navigator === "undefined" || !("mediaSession" in navigator))
      return;
    const ms = navigator.mediaSession;
    try {
      ms.metadata = new MediaMetadata({
        title: `${bookTitle} ${chapterNum}`,
        artist: "Grandpa Teddy",
        album: "Word of God Risen",
      });
      ms.playbackState = status === "playing" ? "playing" : "paused";
      ms.setActionHandler("play", () => mediaCtlRef.current.toggle());
      ms.setActionHandler("pause", () => mediaCtlRef.current.toggle());
      ms.setActionHandler("stop", () => mediaCtlRef.current.stop());
      ms.setActionHandler("seekto", (details) => {
        if (typeof details.seekTime === "number") seekMp3(details.seekTime);
      });
      ms.setActionHandler("seekbackward", (details) =>
        mediaCtlRef.current.seekBy(-(details.seekOffset || 10))
      );
      ms.setActionHandler("seekforward", (details) =>
        mediaCtlRef.current.seekBy(details.seekOffset || 10)
      );
    } catch {
      /* media controls are a courtesy — never break listening */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useMp3, status, bookTitle, chapterNum]);

  if (!useMp3 && !canListen) return null;

  const btn =
    "min-h-12 rounded-full border border-[var(--reader-line)] px-4 py-1.5 text-sm font-medium text-[var(--reader-muted)] transition-colors hover:text-[var(--reader-verse-num)] sm:min-h-0";
  const label =
    status === "playing" ? "Pause" : status === "paused" ? "Resume" : "Listen";
  const icon = status === "playing" ? "⏸" : status === "paused" ? "▶" : "🔊";

  const listenAriaLabel =
    status === "playing"
      ? "Pause listening"
      : status === "paused"
        ? "Resume listening"
        : `Listen to ${bookTitle} ${chapterNum}`;

  return (
    <>
    <span ref={panelRef} className="relative inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={status !== "idle"}
        aria-label={listenAriaLabel}
        title={status === "idle" ? "Listen to this chapter" : label}
        className={btn}
      >
        <span aria-hidden="true">{icon}</span>
        <span className="hidden sm:inline"> {label}</span>
      </button>
      {status !== "idle" && (
        <button
          type="button"
          onClick={stopAll}
          aria-label="Stop listening"
          title="Stop"
          className="min-h-12 rounded-full border border-[var(--reader-line)] px-4 py-1.5 text-sm text-[var(--reader-muted)] transition-colors hover:text-[var(--reader-verse-num)] sm:min-h-0 sm:px-3"
        >
          ⏹
        </button>
      )}
      {status !== "idle" && (
        <button
          type="button"
          onClick={toggleAmbientPref}
          aria-pressed={ambientOn}
          aria-label={ambientOn ? "Turn off warm background music" : "Turn on warm background music"}
          title={ambientOn ? "Background music on" : "Background music off"}
          className="min-h-12 rounded-full border border-[var(--reader-line)] px-3.5 py-1.5 text-sm text-[var(--reader-muted)] transition-colors hover:text-[var(--reader-verse-num)] sm:min-h-0 sm:px-2.5"
          style={ambientOn ? undefined : { opacity: 0.45 }}
        >
          <span aria-hidden="true">🎵</span>
        </button>
      )}
      {useMp3 && status !== "idle" && duration > 0 && (
        <span className="inline-flex items-center gap-2 text-xs text-[var(--reader-muted)]">
          <span className="tabular-nums">{fmt(progress)}</span>
          <input
            type="range"
            min={0}
            max={duration}
            step={0.5}
            value={Math.min(progress, duration)}
            onChange={(e) => seekMp3(parseFloat(e.target.value))}
            aria-label="Seek"
            className="h-1 w-28 cursor-pointer appearance-none rounded-full bg-[var(--reader-line)] accent-[var(--reader-verse-num)] sm:w-40"
          />
          <span className="tabular-nums">{fmt(duration)}</span>
        </span>
      )}
      {useMp3 && status !== "idle" && duration > 0 && (
        <span className="flex basis-full items-center gap-2 text-xs text-[var(--reader-muted)]">
          <span aria-hidden="true">🔈</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => chooseVolume(parseFloat(e.target.value))}
            aria-label="Volume"
            className="h-1 w-28 cursor-pointer appearance-none rounded-full bg-[var(--reader-line)] accent-[var(--reader-verse-num)] sm:w-40"
          />
          <span aria-hidden="true">🔊</span>
        </span>
      )}
      {!useMp3 && (
        <button
          type="button"
          onClick={() => setShowSettings((v) => !v)}
          aria-expanded={showSettings}
          aria-label="Choose a reading voice"
          title="Choose a reading voice"
          className="min-h-12 rounded-full border border-[var(--reader-line)] px-3.5 py-1.5 text-sm text-[var(--reader-muted)] transition-colors hover:text-[var(--reader-verse-num)] sm:min-h-0 sm:px-2.5"
        >
          <span aria-hidden="true">⚙</span>
        </button>
      )}
      {showSettings && !useMp3 && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-[var(--reader-line)] bg-[var(--reader-card)] p-4 shadow-xl">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--reader-muted)]">
              Voice
            </span>
            <select
              value={activeVoice?.voiceURI ?? ""}
              onChange={(e) => chooseVoice(e.target.value)}
              className="w-full rounded-lg border border-[var(--reader-line)] bg-[var(--reader-bg)] px-2 py-2 text-sm text-[var(--reader-ink)]"
            >
              {english.length === 0 && <option value="">Loading voices…</option>}
              {english.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>
          <label className="mt-3 block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--reader-muted)]">
              Speed
            </span>
            <select
              value={rate}
              onChange={(e) => chooseRate(parseFloat(e.target.value))}
              className="w-full rounded-lg border border-[var(--reader-line)] bg-[var(--reader-bg)] px-2 py-2 text-sm text-[var(--reader-ink)]"
            >
              <option value={0.75}>0.75× — slow</option>
              <option value={1}>1× — normal</option>
              <option value={1.25}>1.25×</option>
              <option value={1.5}>1.5× — fast</option>
            </select>
          </label>
          <p className="mt-3 text-xs leading-relaxed text-[var(--reader-muted)]">
            This chapter doesn&rsquo;t have a recording yet, so your phone
            or computer reads it out loud in its own voice. Every device
            comes with several voices — pick the one that&rsquo;s easiest
            for you to hear.
          </p>
        </div>
      )}
      {/* The couldn't-start note also belongs to the inline cluster:
          until Dec 16, 2026 it rendered only inside the floating
          bar, so a non-floating instance could set it and never
          show it. Same words, same kindness copy. */}
      {notice && (
        <p
          role="status"
          className="basis-full rounded-xl border border-[var(--reader-line)] bg-[var(--reader-card)] px-4 py-3 text-sm text-[var(--reader-ink)]"
        >
          {notice}
        </p>
      )}
    </span>

    {/* Floating Listen bar — the same control, kept in reach while the
        reader scrolls. Same gold pill language as the reader's own
        "Mark as read" button; the big tap target is for every hand. */}
    {floating && (
      <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-2">
          {notice && (
            <p
              role="status"
              className="w-full rounded-xl border border-[var(--reader-line)] bg-[var(--reader-card)] px-4 py-3 text-center text-sm text-[var(--reader-ink)] shadow-lg"
            >
              {notice}
            </p>
          )}
          {status !== "idle" && (
            <div className="flex w-full items-center gap-2.5 rounded-full border border-[var(--reader-line)] bg-[var(--reader-card)] px-4 py-2.5 shadow-lg">
              <span aria-hidden="true" className="text-base leading-none">🔈</span>
              <span className="text-sm font-medium text-[var(--reader-muted)]">Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => chooseVolume(parseFloat(e.target.value))}
                aria-label="Volume"
                className="h-1 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-[var(--reader-line)] accent-[var(--reader-verse-num)]"
              />
              <span aria-hidden="true" className="text-base leading-none">🔊</span>
            </div>
          )}
          {/* The chapter's seek bar, kept in reach (Dec 12, 2026):
              the same slider the top-of-page cluster carries, in the
              bar that stays with the reader — until now a listener
              scrolled into the chapter had no way to move within the
              reading or even see where they were in it. */}
          {useMp3 && status !== "idle" && duration > 0 && (
            <div className="flex w-full items-center gap-2.5 rounded-full border border-[var(--reader-line)] bg-[var(--reader-card)] px-4 py-2.5 shadow-lg">
              <span className="tabular-nums text-xs text-[var(--reader-muted)]">
                {fmt(progress)}
              </span>
              <input
                type="range"
                min={0}
                max={duration}
                step={0.5}
                value={Math.min(progress, duration)}
                onChange={(e) => seekMp3(parseFloat(e.target.value))}
                aria-label="Seek"
                className="h-1 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-[var(--reader-line)] accent-[var(--reader-verse-num)]"
              />
              <span className="tabular-nums text-xs text-[var(--reader-muted)]">
                {fmt(duration)}
              </span>
            </div>
          )}
          <div className="flex w-full items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              aria-pressed={status !== "idle"}
              aria-label={listenAriaLabel}
              className={`flex min-h-14 flex-1 items-center justify-center gap-2.5 rounded-full bg-[var(--reader-verse-num)] px-6 py-3.5 text-lg font-semibold text-[var(--reader-bg)] shadow-xl transition-opacity hover:opacity-95 ${helperOpen ? "teddy-point" : ""}`}
            >
              <span aria-hidden="true" className="text-2xl leading-none">
                {status === "playing"
                  ? "⏸"
                  : status === "paused"
                    ? "▶"
                    : "🔊"}
              </span>
              {status === "playing"
                ? "Listening… Pause"
                : status === "paused"
                  ? "Tap to Resume"
                  : "Tap to Listen"}
            </button>
            {status !== "idle" && (
              <button
                type="button"
                onClick={stopAll}
                aria-label="Stop listening"
                title="Stop"
                className="flex min-h-14 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[var(--reader-line)] bg-[var(--reader-card)] px-5 text-[var(--reader-ink)] shadow-xl transition-colors hover:text-[var(--reader-verse-num)]"
              >
                <span aria-hidden="true" className="text-xl leading-none">⏹</span>
                <span className="text-base font-semibold">Stop</span>
              </button>
            )}
            {status !== "idle" && (
              <button
                type="button"
                onClick={toggleAmbientPref}
                aria-pressed={ambientOn}
                aria-label={ambientOn ? "Turn off the background music" : "Turn on the background music"}
                title={ambientOn ? "Background music on" : "Background music off"}
                className="flex min-h-14 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[var(--reader-line)] bg-[var(--reader-card)] px-5 text-[var(--reader-ink)] shadow-xl transition-colors hover:text-[var(--reader-verse-num)]"
                style={ambientOn ? undefined : { opacity: 0.55 }}
              >
                <span aria-hidden="true" className="text-xl leading-none">🎵</span>
                <span className="text-base font-semibold">Music</span>
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <button
              ref={showHelperRef}
              type="button"
              onClick={() => setHelperOpen(true)}
              aria-haspopup="dialog"
              className="rounded-full border border-[var(--reader-line)] bg-[var(--reader-card)]/95 px-4 py-1.5 text-sm font-medium text-[var(--reader-muted)] shadow-lg transition-colors hover:text-[var(--reader-verse-num)]"
            >
              New here? Teddy can show you
            </button>
            {/* The arrow tour's replay door (Jason, Nov 11, 2026):
                a sibling pill beside Teddy's own — the helper card
                stays his, this one re-arms the homepage's five
                arrows and comes home to watch them. */}
            <button
              type="button"
              onClick={replayArrowTour}
              className="rounded-full border border-[var(--reader-line)] bg-[var(--reader-card)]/95 px-4 py-1.5 text-sm font-medium text-[var(--reader-muted)] shadow-lg transition-colors hover:text-[var(--reader-verse-num)]"
            >
              See the homepage arrows →
            </button>
          </div>
        </div>
      </div>
    )}

    {/* Teddy helper — Grandpa Teddy points out the Listen button, once,
        in plain words. He comes back anytime via "New here?". The card
        also offers the homepage's arrow tour (Jason, Nov 11, 2026):
        helper card first, then the arrows — see replayArrowTour. */}
    {floating && helperOpen && (
      <div
        role="dialog"
        aria-modal="false"
        aria-label="Grandpa Teddy shows you how to listen"
        className="teddy-helper fixed inset-x-0 bottom-36 z-50 px-3 sm:px-6"
      >
        <div className="mx-auto flex max-w-md items-start gap-4 rounded-2xl border border-[var(--reader-line)] bg-[var(--reader-card)] p-5 shadow-2xl">
          <Image
            src="/images/teddy-faces/guide.webp"
            alt="Grandpa Teddy pointing the way, in his straw hat and overalls"
            width={72}
            height={72}
            className="h-[72px] w-[72px] shrink-0 rounded-full object-cover"
          />
          <div>
            <p className="text-lg leading-relaxed text-[var(--reader-ink)]">
              Hello, friend. Tap the gold Listen button and I&rsquo;ll read
              this chapter out loud to you.
            </p>
            <button
              ref={gotItRef}
              type="button"
              onClick={dismissHelper}
              className="mt-4 rounded-full bg-[var(--reader-verse-num)] px-6 py-2.5 text-base font-semibold text-[var(--reader-bg)] transition-opacity hover:opacity-95"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
