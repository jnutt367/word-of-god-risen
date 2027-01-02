"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type SyntheticEvent,
} from "react";
import { createPortal } from "react-dom";
import { beatWatch } from "@/lib/heartbeat";
import { setVideoOpen } from "@/lib/video-open";
import WatchPlayer, { type FilmChapter } from "./WatchPlayer";
import TvCommunity from "./TvCommunity";

/**
 * The video door — how every video in this app opens.
 *
 * Oct 20, 2026 (Jason's rule): tapping a video must never carry the
 * reader off to YouTube without asking — so every door asked first:
 * "Watch here," or "Open in YouTube."
 *
 * Oct 31, 2026 (Jason's ruling, superseding the gate): the asking
 * itself was leaving views on the table. Now the tap IS the answer:
 *
 *   ▶ The video plays HERE, immediately, in the app — and the watch
 *     counts on that tap (the click is the intent; no amount of
 *     watching is owed). No one is carried off anywhere.
 *   "Open in YouTube ↗" rests beside the player for readers who'd
 *     rather go — an offer, never a gate. Its tap counts too (the
 *     beat has usually already fired; the dedupe keeps one count
 *     per video per visit either way).
 *
 * Every video door in the app opens through this dialog or through
 * the same tap-to-play pattern (VideoEmbed plays in place), so the
 * ruling holds everywhere at once.
 */

export type VideoChoiceModalEndCard = {
  videoId: string;
  title: string;
  thumb?: string;
  thumbAlt?: string;
  note?: string;
  vertical?: boolean;
  next?: VideoChoiceModalEndCard;
};

export function useVideoChoice() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openChoice = useCallback((e: SyntheticEvent) => {
    triggerRef.current = e.currentTarget as HTMLElement;
    setOpen(true);
  }, []);

  const closeChoice = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) {
      // Focus returns to the card that asked, once the dialog is gone.
      requestAnimationFrame(() => {
        const el = triggerRef.current;
        if (el && el.isConnected) el.focus();
      });
    }
  }, []);

  return { open, openChoice, closeChoice };
}

export function VideoChoiceModal({
  onClose,
  videoId,
  title,
  youtubeUrl,
  vertical = false,
  onWatchHere,
  endCard,
  endCardOnEndedOnly = false,
  startSeconds,
  onProgress,
  onEnded,
  onPlay,
  chapters,
  readHref,
  readLabel,
  community = false,
}: {
  onClose: (returnFocus?: boolean) => void;
  videoId: string;
  title: string;
  /** Where "Open in YouTube" goes — offered beside the player. */
  youtubeUrl: string;
  /** Shorts are 9:16; everything else is 16:9. */
  vertical?: boolean;
  /**
   * When given, playback hands off to the caller instead of opening
   * the player in this dialog (VideoEmbed plays in place). Kept for
   * compatibility: the beat fires and the handoff happens on open.
   */
  onWatchHere?: () => void;
  /** Next film in the series (Jason, Dec 28, 2026): when this
   *  film ends, an end card offers it and plays it right here
   *  in the app — first Enoch to second, never out to YouTube. */
  endCard?: {
    videoId: string;
    title: string;
    thumb?: string;
    thumbAlt?: string;
    note?: string;
    vertical?: boolean;
    /** The film after that one, so Up Next chains down the
     *  whole series (Jason, Dec 31, 2026). */
    next?: VideoChoiceModalEndCard;
  };
  /** Short welcome film (Jason, Jan 1, 2027): Up Next waits
   *  for ENDED instead of covering the closing words at 20s
   *  remaining. Applies to the first film only; chained films
   *  keep the normal final-stretch cover. */
  endCardOnEndedOnly?: boolean;
  /** Resume point + progress reporting (TruVINE TV continue
   *  watching, Jason Dec 28, 2026). */
  startSeconds?: number;
  onProgress?: (videoId: string, position: number, duration: number) => void;
  onEnded?: (videoId: string) => void;
  /** Extra play door (Jesus TV count) — fired beside beatWatch. */
  onPlay?: (videoId: string) => void;
  /** Chapter markers from the film's own captions (Dec 31, 2026). */
  chapters?: FilmChapter[];
  /** Read Along door under the film (Dec 31, 2026): one quiet
   *  button into the exact chapter in the app. */
  readHref?: string;
  readLabel?: string;
  /** Jesus TV fellowship under the player (Jason, Jan 1, 2027):
   *  vine heart + count and an "Add a comment…" box right under
   *  the film, YouTube-mobile easy. Only Jesus TV doors pass it. */
  community?: boolean;
}) {
  const [current, setCurrent] = useState({ videoId, title, youtubeUrl, vertical });
  const [ended, setEnded] = useState(false);
  /* Cover YouTube's end screen in the final stretch (Jason,
   * Dec 28, 2026): our next card rises at 20s remaining with
   * the countdown synced to the film's end, instead of only
   * on ENDED after YouTube's clickable card has already
   * shown. Keep watching dismisses it — the player's shield
   * still blocks YouTube's card — and it returns at ENDED
   * with no countdown. */
  const [endDismissed, setEndDismissed] = useState(false);
  /* Next-episode countdown (Jason, Dec 28, 2026): the end card
   * counts down and plays the next film by itself, like the
   * best library apps — and Back / Cancel stops it cold, so a
   * family is never carried somewhere they did not choose. */
  const [countdown, setCountdown] = useState<number | null>(null);
  const [upNext, setUpNext] = useState(endCard);
  const playNext = useCallback(() => {
    if (!upNext) return;
    setCountdown(null);
    setCurrent({ videoId: upNext.videoId, title: upNext.title, youtubeUrl: `https://www.youtube.com/watch?v=${upNext.videoId}`, vertical: !!upNext.vertical });
    setUpNext(upNext.next);
    setEnded(false);
    setEndDismissed(false);
  }, [upNext]);
  useEffect(() => {
    if (countdown === null) return;
    const t = setTimeout(() => {
      if (countdown <= 1) playNext();
      else setCountdown(countdown - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [countdown, playNext]);
  const nextRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const handedOff = useRef(false);

  // The tap already happened — the watch counts now, and playback
  // begins. For in-place callers, hand off and step aside.
  useEffect(() => {
    beatWatch(current.videoId);
    onPlay?.(current.videoId);
    if (onWatchHere && !handedOff.current) {
      handedOff.current = true;
      onWatchHere();
      onClose(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current.videoId]);
  useEffect(() => {
    if (ended && !endDismissed) nextRef.current?.focus();
  }, [ended, endDismissed]);

  // Hold the page still behind the dialog, land focus on it, keep
  // Escape and Tab inside it. Holding still now also means RAISING
  // the video-open signal (lib/video-open.ts, Nov 5, 2026): while
  // the film plays, the page behind it rests — the map's breathing
  // pauses, the hero stops walking, the heartbeat poll skips — so
  // a small phone spends itself on the film, not on the scenery.
  // The cleanup lowers it again on EVERY way out (Close, Escape,
  // backdrop tap, unmount), so the page always wakes.
  useEffect(() => {
    dialogRef.current?.focus();
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    setVideoOpen(true);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Capture phase + stop: menus behind the dialog (the header's
        // own Escape handler) must not also react to this keypress.
        e.stopPropagation();
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const box = dialogRef.current;
        if (!box) return;
        const focusables = box.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (document.activeElement === box) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey, true);
    // Remote Back (Jason, Dec 27, 2026): on the Fire Stick / Google
    // TV the Back button is browser history, so the open player
    // takes one history entry — Back closes the film and returns
    // to the hub/chapter, never leaving the app. Closing any other
    // way removes that entry again.
    let popped = false;
    const onPop = () => {
      popped = true;
      onClose();
    };
    if (!onWatchHere) {
      window.history.pushState({ wogrVideoChoice: true }, "");
      window.addEventListener("popstate", onPop);
    }
    return () => {
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("popstate", onPop);
      if (
        !onWatchHere &&
        !popped &&
        (window.history.state as { wogrVideoChoice?: boolean } | null)
          ?.wogrVideoChoice === true
      ) {
        window.history.back();
      }
      setVideoOpen(false);
      root.style.overflow = prevOverflow;
    };
    // Session-level: swapping to the end-card next film must not
    // tear down / re-push the Back entry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, onWatchHere]);

  if (onWatchHere) {
    // In-place callers never see the dialog — the tap already
    // counted and playback already began in their own frame.
    return null;
  }

  return createPortal(
    <div
      // The veil is plain dark, no backdrop blur (Nov 5, 2026):
      // blurring the whole live page under a playing film cost a
      // low-end phone a frame-tax it paid in pauses and freezes.
      // Same vineyard-950/80 look family, none of the filter cost.
      className="fixed inset-0 z-[100] flex items-center justify-center bg-vineyard-950/80 p-4"
      onClick={() => onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`video-choice-dialog relative max-h-[92dvh] w-full overflow-y-auto rounded-2xl border border-gold-500/25 bg-vineyard-900 shadow-[0_24px_60px_rgba(0,0,0,0.6)] ${
          current.vertical ? "max-w-sm p-3" : "max-w-3xl p-3"
        }`}
      >
        <h2 id={titleId} className="sr-only">
          {current.title}
        </h2>
        <div
          className={
            current.vertical
              ? "relative mx-auto aspect-[9/16] w-[min(84vw,42dvh)] bg-black"
              : "relative aspect-video w-full bg-black"
          }
        >
          {/* The player is WatchPlayer, not a plain iframe, so a
              watch here can be counted — its PLAYING fire stands
              behind the tap's beat as a backstop. Full-screen rides
              the player's own controls. */}
          <WatchPlayer seekControls chapters={current.videoId === videoId ? chapters : undefined} key={current.videoId} videoId={current.videoId} title={current.title} startSeconds={current.videoId === videoId ? startSeconds : undefined} onProgress={onProgress ? (pos, dur) => onProgress(current.videoId, pos, dur) : undefined} onNearEnd={(remaining) => { if (upNext && current.videoId !== upNext.videoId && !ended && !(endCardOnEndedOnly && current.videoId === videoId)) { setEnded(true); setCountdown(Math.max(1, Math.ceil(remaining))); } }} onEnded={() => { onEnded?.(current.videoId); if (upNext && current.videoId !== upNext.videoId) { if (ended && countdown !== null) return; setEndDismissed(false); if (!ended) setCountdown(10); setEnded(true); } }} />
          {ended && !endDismissed && upNext && current.videoId !== upNext.videoId && (
            <div data-tv-end-card="next-in-series" className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 p-4">
              <div className="w-full max-w-md overflow-hidden rounded-xl bg-vineyard-900 shadow-2xl ring-1 ring-gold-300/40">
                {upNext.thumb && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={upNext.thumb} alt={upNext.thumbAlt ?? `${upNext.title} — next film art`} className="aspect-video w-full object-cover" />
                )}
                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-300">Up Next</p>
                  <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-cream-100">{upNext.title}</h3>
                  {upNext.note && <p className="mt-1 text-sm leading-relaxed text-cream-100/85">{upNext.note}</p>}
                  {countdown !== null && (
                    <p data-tv-end-card-countdown="true" aria-live="polite" className="mt-2 text-base font-semibold text-gold-300">
                      Playing next in {countdown}… press Cancel or Back to stay here.
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button ref={nextRef} type="button" data-tv-end-card-next="true" onClick={playNext} aria-label={`Watch now, here in the app — ${upNext.title}`} className="min-h-[52px] cursor-pointer rounded-full bg-cream-100 px-6 text-lg font-bold text-vineyard-950 shadow-xl transition duration-200 hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">▶ Watch now</button>
                    {countdown !== null && (
                      <button type="button" data-tv-end-card-cancel="true" onClick={() => setCountdown(null)} className="min-h-[52px] cursor-pointer rounded-full bg-black/50 px-5 text-base font-semibold text-cream-100 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">Cancel countdown</button>
                    )}
                    <button type="button" data-tv-end-card-keep-watching="true" onClick={() => { setEndDismissed(true); setCountdown(null); }} className="min-h-[52px] cursor-pointer rounded-full bg-black/50 px-5 text-base font-semibold text-cream-100 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">Not now</button>
                    <button type="button" onClick={() => onClose()} className="min-h-[52px] cursor-pointer rounded-full bg-black/50 px-5 text-base font-semibold text-cream-100 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">Back</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        {community && (
          <>
            <p className="mt-3 px-1 font-display text-lg font-bold leading-snug tracking-tight text-cream-100">{current.title}</p>
            <TvCommunity key={current.videoId} compact videoId={current.videoId} title={current.title} />
          </>
        )}
        <p className="mt-2 px-1 text-sm text-sage-300">
          📺 On a Fire Stick or TV: tap “Open in YouTube,” then
          YouTube&rsquo;s cast icon, and choose your TV — your phone
          becomes the remote.
        </p>
        <div className="mt-3 flex items-center justify-between gap-4 px-1 pb-1">
          {!community && <p className="min-w-0 truncate text-sm text-sage-300">{current.title}</p>}
          <span className="flex shrink-0 flex-wrap items-center gap-2">
            {readHref && current.videoId === videoId && (
              <a href={readHref} data-tv-read-along="true" aria-label={`${readLabel ?? "Read along"} — ${current.title}`}
                className="flex min-h-[48px] items-center rounded-full bg-black/50 px-5 text-base font-semibold text-cream-100 ring-1 ring-gold-300/40 transition-colors motion-reduce:transition-none hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                {readLabel ?? "Read along"} →
              </a>
            )}
            <a
              href={current.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => beatWatch(current.videoId)}
              className="flex min-h-[48px] items-center rounded-lg px-3 text-base font-medium text-sage-300 transition-colors hover:bg-vineyard-800 hover:text-cream-100"
            >
              Open in YouTube <span aria-hidden="true">↗</span>
            </a>
            <button
              type="button"
              onClick={() => onClose()}
              className="min-h-[48px] cursor-pointer rounded-lg px-4 text-base font-semibold text-gold-300 transition-colors hover:bg-vineyard-800 hover:text-gold-400"
            >
              Close
            </button>
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
