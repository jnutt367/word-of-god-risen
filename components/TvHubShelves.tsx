"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { beatTvPlay, beatWatch } from "@/lib/heartbeat";
import {
  clearProgress, formatClock, isResumable, loadFavorites, loadProgress,
  loadWatched, progressPercent, recordWatched, saveProgress, toggleFavorite,
  TV_LIBRARY_EVENT, type TvFavorite, type TvProgress, type TvWatched,
} from "@/lib/tv-library";
import { setVideoOpen } from "@/lib/video-open";
import { useVideoChoice, VideoChoiceModal } from "./VideoChoice";
import WatchPlayer, { type FilmChapter } from "./WatchPlayer";
import TvCommunity from "./TvCommunity";

/**
 * TruVINE TV hub shelves (Jason, Dec 27, 2026): a film card plays
 * HERE, inside the app — the widescreen version on the big screen,
 * just like a Short plays in the app on the phone. It never carries
 * the family off to YouTube; "Open in YouTube" rests beside the
 * player as an offer. Remote: arrows move the gold ring, OK plays,
 * Back closes the film and returns to the hub. Chapter cards stay
 * ordinary in-app links; the channel card is the one true exit.
 */

export type TvCard = {
  title: string;
  note: string;
  /** In-app chapter/page link. */
  href?: string;
  /** YouTube video played in-app when selected. */
  videoId?: string;
  /** Shorts are 9:16; widescreen films are 16:9. */
  vertical?: boolean;
  /** True external exit (the YouTube channel itself). */
  externalHref?: string;
  /** Treated thumbnail art; defaults to the video's seated
   *  YouTube thumbnail (shelf crop for Shorts, maxres wide). */
  thumb?: string;
  thumbAlt?: string;
  /** Extra crop for art with baked-in bars (e.g. Genesis cover). */
  thumbClassName?: string;
  /** Clean, text-free hero art (never a treated thumbnail). */
  heroThumb?: string;
  /** Focal point so full-bleed crops never cut faces. */
  heroPos?: string;
  /** Next film in the series: when this film ends, an end card
   *  offers it and plays it right here in the app (Jason,
   *  Dec 28, 2026 — first Enoch to second). */
  next?: TvCard;
  /** Scripture passage for the details panel; defaults to the
   *  part of the title after the em dash. */
  passage?: string;
  /** Human duration for the details panel, when known. */
  duration?: string;
  /** Secondary read door beside hero Play (Jason, Dec 29, 2026:
   *  Genesis hero plays the film, reading stays one tap away). */
  readHref?: string;
  readLabel?: string;
  /** Top fold is watch only (Jason, Jan 1, 2027): hero, New Year
   *  card, welcome, and New This Week carry no read buttons —
   *  reading doors rest lower, quiet, on the shelves below. */
  hideReadDoor?: boolean;
  /** Real publish date (ISO, yyyy-mm-dd) for the New This Week
   *  shelf (Jason, Dec 31, 2026): films age off by date after
   *  seven days, never by hand. */
  publishedAt?: string;
  /** Chapter markers from the film's own captions/description
   *  (Jason, Dec 31, 2026) — never invented timestamps. */
  chapters?: FilmChapter[];
  /** Welcome hero only (Jason, Jan 1, 2027): the film autoplays
   *  MUTED behind the hero title with captions, and a speaker
   *  prompt invites one tap/select to hear Teddy from the
   *  beginning. Browsers block autoplay WITH sound, so muted
   *  motion + an honest speaker door is the welcome. Reduced
   *  motion / data-saver visitors keep the still hero. */
  heroAutoplayMuted?: boolean;
  /** Short welcome film (Jason, Jan 1, 2027): the Up Next end
   *  card waits until the film truly ends instead of rising
   *  20s early and covering Teddy's closing words. The card
   *  then counts down into Genesis, cancellable as always. */
  endCardOnEndedOnly?: boolean;
};

/** New This Week window: published within the last seven days. */
export function isNewThisWeek(publishedAt: string | undefined, now = new Date()): boolean {
  if (!publishedAt) return false;
  const t = Date.parse(`${publishedAt}T12:00:00`);
  if (Number.isNaN(t)) return false;
  const age = now.getTime() - t;
  return age >= -86400000 && age <= 7 * 86400000;
}

/* Library state shared by hero, cards, search, details
 * (Jason, Dec 28, 2026): continue watching, favorites, and a
 * details panel for every title — the true video-library feel. */
type TvLibraryCtx = {
  progress: Record<string, TvProgress>;
  favorites: TvFavorite[];
  isFavorite: (card: TvCard) => boolean;
  toggleFav: (card: TvCard) => void;
  openDetails: (card: TvCard) => void;
  recordProgress: (card: TvCard, position: number, duration: number) => void;
  finishProgress: (videoId: string) => void;
  removeProgress: (videoId: string) => void;
  watched: Record<string, TvWatched>;
};
const TvLibraryContext = createContext<TvLibraryCtx>({
  progress: {}, favorites: [], isFavorite: () => false,
  toggleFav: () => {}, openDetails: () => {},
  recordProgress: () => {}, finishProgress: () => {},
  removeProgress: () => {}, watched: {},
});
const cardKey = (c: TvCard) => c.videoId ?? c.href ?? c.externalHref ?? c.title;
function useTvLibraryState(openDetails: (c: TvCard) => void): TvLibraryCtx {
  const [progress, setProgress] = useState<Record<string, TvProgress>>({});
  const [favorites, setFavorites] = useState<TvFavorite[]>([]);
  const [watched, setWatched] = useState<Record<string, TvWatched>>({});
  useEffect(() => {
    const sync = () => { setProgress(loadProgress()); setFavorites(loadFavorites()); setWatched(loadWatched()); };
    sync();
    window.addEventListener(TV_LIBRARY_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(TV_LIBRARY_EVENT, sync); window.removeEventListener("storage", sync); };
  }, []);
  return useMemo<TvLibraryCtx>(() => ({
    progress, favorites, watched, openDetails,
    isFavorite: (c) => favorites.some((f) => f.key === cardKey(c)),
    toggleFav: (c) => toggleFavorite({ key: cardKey(c), videoId: c.videoId, href: c.href, title: c.title, note: c.note, thumb: c.thumb, vertical: c.vertical }),
    recordProgress: (c, position, duration) => {
      if (c.videoId) saveProgress({ videoId: c.videoId, title: c.title, note: c.note, thumb: c.thumb, vertical: c.vertical, position, duration, updatedAt: Date.now() });
    },
    finishProgress: (videoId) => { recordWatched(videoId, true); clearProgress(videoId); },
    removeProgress: (videoId) => clearProgress(videoId),
  }), [progress, favorites, watched, openDetails]);
}

/* Up Next chain (Jason, Dec 31, 2026): the whole series order
 * rides along, so each film that ends offers the next, all the
 * way down the journey. */
export type TvEndCard = {
  videoId: string; title: string; thumb?: string; thumbAlt?: string;
  note?: string; vertical?: boolean; next?: TvEndCard;
};
export function toEndCard(card: TvCard | undefined, depth = 0): TvEndCard | undefined {
  if (!card?.videoId || depth > 24) return undefined;
  return {
    videoId: card.videoId, title: card.title, thumb: card.thumb,
    thumbAlt: card.thumbAlt, note: card.note, vertical: card.vertical,
    next: toEndCard(card.next, depth + 1),
  };
}

export function resolveNext(
  card: TvCard,
  byKey: Map<string, TvCard>,
  journeys: string[][] | undefined,
  depth = 0
): TvCard {
  if (depth > 24) return card;
  if (card.next?.videoId) return { ...card, next: resolveNext(card.next, byKey, journeys, depth + 1) };
  if (!card.videoId || !journeys) return card;
  for (const seq of journeys) {
    const i = seq.indexOf(card.videoId);
    if (i >= 0 && i < seq.length - 1) {
      const successor = byKey.get(seq[i + 1]);
      if (successor) return { ...card, next: resolveNext(successor, byKey, journeys, depth + 1) };
    }
  }
  return card;
}

function TvCardItem({ card, removable }: { card: TvCard; removable?: boolean }) {
  const choice = useVideoChoice();
  /* Hover/focus preview (Jason, Dec 31, 2026): resting on a
   * film card shows a muted glimpse, YouTube-style, after a
   * calm delay so fast remote travel never strobes. Muted
   * always, stops the moment focus leaves, and reduced-motion
   * viewers never get preview motion at all. */
  const [preview, setPreview] = useState(false);
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startPreview = () => {
    if (!card.videoId || choice.open) return;
    /* Fire Stick pass (Jason, Jan 1, 2027): no preview iframe
     * in TV mode — each resting focus spun up a whole YouTube
     * embed on a weak TV browser, which is exactly the
     * clunkiness Jason felt. The gold ring is the feedback. */
    if (document.documentElement.classList.contains("tv-mode")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (previewTimer.current) clearTimeout(previewTimer.current);
    previewTimer.current = setTimeout(() => setPreview(true), 900);
  };
  const stopPreview = () => {
    if (previewTimer.current) clearTimeout(previewTimer.current);
    setPreview(false);
  };
  useEffect(() => () => { if (previewTimer.current) clearTimeout(previewTimer.current); }, []);
  useEffect(() => {
    const stop = () => { if (previewTimer.current) clearTimeout(previewTimer.current); setPreview(false); };
    window.addEventListener("wogr:one-sound", stop);
    return () => window.removeEventListener("wogr:one-sound", stop);
  }, []);
  // Shelf films duck House Sound like hero/details films do
  // (the modal path never raised wogr:tv-playing).
  useEffect(() => {
    if (!choice.open) return;
    window.dispatchEvent(new CustomEvent("wogr:tv-playing", { detail: true }));
    return () => { window.dispatchEvent(new CustomEvent("wogr:tv-playing", { detail: false })); };
  }, [choice.open]);
  const lib = useContext(TvLibraryContext);
  const showRead = !!(card.readHref && card.videoId && !card.hideReadDoor);
  const prog = card.videoId ? lib.progress[card.videoId] : undefined;
  const resumable = isResumable(prog);
  const fav = lib.isFavorite(card);
  const thumb =
    card.thumb ??
    (card.videoId
      ? `https://i.ytimg.com/vi/${card.videoId}/${card.vertical ? "oar2" : "maxresdefault"}.jpg`
      : undefined);
  const inner = (
    <>
      {/* Uniform 16:9 media on every card (Netflix rows): portrait
          Short art center-crops into the same landscape frame as
          widescreen films, so no row mixes card heights. */}
      <span className="relative block aspect-video w-full shrink-0 overflow-hidden bg-vineyard-950">
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb}
            alt={card.thumbAlt ?? `${card.title} — film thumbnail`}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              const img = e.currentTarget;
              if (card.videoId && !img.src.endsWith("hqdefault.jpg")) {
                img.src = `https://i.ytimg.com/vi/${card.videoId}/hqdefault.jpg`;
              }
            }}
            className={`block h-full w-full object-cover object-center ${card.thumbClassName ?? ""}`}
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-vineyard-800 via-vineyard-900 to-vineyard-950 text-6xl"
          >
            {card.videoId || card.externalHref ? "▶" : "📖"}
          </span>
        )}
        {/* One consistent title look on EVERY card, same as the
            corrected Enoch cards (Jason, Dec 27): gold serif
            title with the reference as a white letter-spaced
            subline, over a little transparent black right behind
            the title — a soft dark gradient veil, never a hard
            black box — so the gold reads clean over busy art.
            Two cheap gradient layers (no blur filter, Fire Stick
            friendly): a full-width foot gradient plus a soft
            elliptical patch hugging the title block itself. */}
        <span aria-hidden="true" data-tv-card-title="enoch-consistent" data-tv-title-veil="soft-transparent-black" className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-4 pb-3 pt-16">
          <span
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 115% 90% at 28% 108%, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.58) 46%, rgba(0,0,0,0.28) 68%, rgba(0,0,0,0) 86%)",
            }}
          />
          <span className="relative block font-display text-2xl font-bold uppercase leading-tight tracking-wide text-gold-300" style={{color:"#f0cd7e",textShadow:"0 2px 10px rgba(0,0,0,.95)"}}>{card.title.split(" — ")[0]}</span>
          {card.title.includes(" — ") && (
            <span className="relative mt-1 block text-xs font-bold uppercase tracking-[0.22em] text-cream-100 sm:text-sm" style={{textShadow:"0 1px 6px rgba(0,0,0,.95)"}}>{card.title.split(" — ").slice(1).join(" — ")}</span>
          )}
        </span>
      </span>
      {preview && card.videoId && !choice.open && (
        <span aria-hidden="true" data-tv-card-preview="muted" className="pointer-events-none absolute inset-x-0 top-0 z-[5] block aspect-video overflow-hidden bg-black">
          <iframe
            title=""
            tabIndex={-1}
            aria-hidden="true"
            src={`https://www.youtube-nocookie.com/embed/${card.videoId}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&start=5`}
            allow="autoplay; encrypted-media"
            className="pointer-events-none h-full w-full border-0"
          />
        </span>
      )}
      <span className={`block flex-1 p-5 ${showRead ? "pb-16" : ""}`}>
        <span className="block text-[11px] font-bold uppercase tracking-[0.22em] text-gold-300">
          {resumable && prog ? `▶ Resume at ${formatClock(prog.position)}` : card.videoId ? "▶ Play here" : card.externalHref ? "▶ Watch" : "Read & hear"}
        </span>
        <span className="mt-1.5 line-clamp-2 block text-base leading-relaxed text-sage-300">
          {card.note}
        </span>
      </span>
    </>
  );
  const cls =
    "relative flex h-full min-h-32 w-full cursor-pointer touch-manipulation flex-col overflow-hidden rounded-xl bg-vineyard-900/90 text-left shadow-lg shadow-black/40 transition-shadow duration-200 ease-out motion-reduce:transition-none group-hover:z-10 group-hover:shadow-2xl group-hover:shadow-black/60 group-hover:ring-2 group-hover:ring-gold-300/70 focus-visible:z-10 focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:shadow-2xl focus-visible:shadow-black/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300";

  const overlay = (
    <>
      {isNewThisWeek(card.publishedAt) && (
        <span data-tv-new-mark="true" className={`absolute ${removable ? "left-16" : "left-3"} top-3 z-20 rounded-full bg-gold-300 px-3 py-1 text-sm font-bold uppercase tracking-wide text-vineyard-950 shadow-lg shadow-black/50`}>
          New
        </span>
      )}
      {showRead && (
        <a href={card.readHref} data-tv-read-along="true"
          aria-label={`${card.readLabel ?? "Read along"} — ${card.title}`}
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={stopPreview} onFocus={(e)=>{e.stopPropagation();stopPreview();}} className="tv-card-overlay-btn absolute bottom-3 left-3 z-20 flex min-h-[44px] cursor-pointer items-center rounded-full bg-black/65 px-4 text-base font-semibold text-cream-100 ring-1 ring-gold-300/40 transition-colors motion-reduce:transition-none hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
          {card.readLabel ?? "Read along"} →
        </a>
      )}
      <button type="button" data-tv-favorite={fav ? "saved" : "save"} aria-pressed={fav}
        aria-label={fav ? `Remove from favorites — ${card.title}` : `Save to favorites — ${card.title}`}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); lib.toggleFav(card); }}
        onMouseEnter={stopPreview} onFocus={(e)=>{e.stopPropagation();stopPreview();}} className="tv-card-overlay-btn absolute right-3 top-3 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/65 text-xl text-gold-300 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
        <span aria-hidden="true">{fav ? "♥" : "♡"}</span>
      </button>
      <button type="button" data-tv-details="true"
        aria-label={`Details — ${card.title}`}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); lib.openDetails(card); }}
        onMouseEnter={stopPreview} onFocus={(e)=>{e.stopPropagation();stopPreview();}} className="tv-card-overlay-btn absolute bottom-2 right-3 z-20 flex min-h-[44px] cursor-pointer items-center bg-transparent px-2 text-sm font-semibold text-cream-100/90 underline decoration-cream-100/50 underline-offset-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] transition-colors hover:text-gold-300 hover:decoration-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
        Details
      </button>
      {removable && card.videoId && (
        <button type="button" data-tv-continue-remove="true"
          aria-label={`Remove from continue watching — ${card.title}`}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); lib.removeProgress(card.videoId!); }}
          onMouseEnter={stopPreview} onFocus={(e)=>{e.stopPropagation();stopPreview();}} className="tv-card-overlay-btn absolute left-3 top-3 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/65 text-lg font-bold text-cream-100 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
          <span aria-hidden="true">✕</span>
        </button>
      )}
    </>
  );
  if (card.videoId) {
    return (
      <span className="group relative block h-full" onMouseEnter={startPreview} onMouseLeave={stopPreview} onFocus={(e)=>{ if((e.target as HTMLElement).closest(".tv-card-overlay-btn")) { stopPreview(); return; } startPreview(); }} onBlur={stopPreview}>
        <button
          type="button"
          onClick={choice.openChoice}
          aria-haspopup="dialog"
          aria-label={`${resumable && prog ? `Resume at ${formatClock(prog.position)}` : "Play here in the app"} — ${card.title}`}
          className={cls}
        >
          {inner}
        </button>
        {overlay}
        {choice.open && (
          <VideoChoiceModal
            onClose={choice.closeChoice}
            videoId={card.videoId}
            title={card.title}
            youtubeUrl={`https://www.youtube.com/watch?v=${card.videoId}`}
            vertical={card.vertical}
            startSeconds={resumable ? prog?.position : undefined}
            onProgress={(vid, pos, dur) => lib.recordProgress(vid === card.videoId ? card : (card.next ?? card), pos, dur)}
            onEnded={(vid) => lib.finishProgress(vid)}
            onPlay={beatTvPlay}
            chapters={card.chapters}
            readHref={showRead ? card.readHref : undefined}
            readLabel={showRead ? card.readLabel : undefined}
            community
            endCardOnEndedOnly={card.endCardOnEndedOnly}
            endCard={toEndCard(card.next)}
          />
        )}
      </span>
    );
  }
  if (card.externalHref) {
    return (
      <span className="group relative block h-full">
        <a href={card.externalHref} target="_blank" rel="noopener noreferrer" className={cls}>
          {inner}
        </a>
        {overlay}
      </span>
    );
  }
  return (
    <span className="group relative block h-full">
      <Link href={card.href ?? "/"} className={cls}>
        {inner}
      </Link>
      {overlay}
    </span>
  );
}


/** Watch cards inside a top-fold card (Jason, Jan 1, 2027): the
 *  New Year card carries films to press play on, right inside
 *  the celebration — no read buttons up top. */
export function TvWatchCards({ cards }: { cards: TvCard[] }) {
  return (
    <div data-tv-watch-cards="true" className="pointer-events-auto mx-auto mt-6 grid max-w-5xl gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <TvCardItem key={cardKey(c)} card={{ ...c, hideReadDoor: true }} />
      ))}
    </div>
  );
}

/* Is this a TV browser (Fire Stick / Google TV)? TvRemoteNav
 * sets html.tv-mode; watch it so the hero can stay light. */
function useTvMode(): boolean {
  const [tv, setTv] = useState(false);
  useEffect(() => {
    const check = () =>
      setTv(document.documentElement.classList.contains("tv-mode"));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => mo.disconnect();
  }, []);
  return tv;
}

function TvHero({ cards }: { cards: TvCard[] }) {
  const tvMode = useTvMode();
  const lib = useContext(TvLibraryContext);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  /* The hero film plays RIGHT THERE in the hero (Jason, Dec 28,
   * 2026: "can we make the video on the hero play right there in
   * the hero") — no pop-out dialog over the hub. Play swaps the
   * hero art for the player filling the hero; Back / Escape /
   * Close / the film ending returns to the hero art with focus
   * back on Play. Shelf cards keep their dialog; only the hero
   * plays in place. */
  const [playing, setPlaying] = useState<TvCard | null>(null);
  const [startAt, setStartAt] = useState<number | undefined>(undefined);
  const [ended, setEnded] = useState(false);
  /* End-card phase (Jason, Dec 28, 2026): YouTube's end screen
   * rises in the final stretch, so our next card must cover
   * BEFORE the film ends, not only on ENDED. "near" = raised
   * at 20s remaining with the countdown synced to the film's
   * own end; Keep watching dismisses it (the player's shield
   * still blocks YouTube's card) and it returns at ENDED with
   * no countdown, respecting that choice. */
  const [endDismissed, setEndDismissed] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [calmHero, setCalmHero] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saver = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setCalmHero(reduced || saver);
  }, []);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const playRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const poppedRef = useRef(false);
  useEffect(() => { window.dispatchEvent(new CustomEvent("wogr:tv-playing", { detail: !!playing })); return () => { window.dispatchEvent(new CustomEvent("wogr:tv-playing", { detail: false })); }; }, [playing]);
  useEffect(() => {
    if (paused || playing || cards.length < 2) return;
    // Couch calm (Jason, Dec 31, 2026): nothing moves while a
    // family is deciding — reduced-motion viewers keep one
    // still hero, and a hidden tab never rotates unseen.
    // Fire Stick pass (Jan 1, 2027): TV mode keeps one still
    // hero too — rotation crossfades full-screen art on a weak
    // GPU and moves the Play target under the remote.
    if (tvMode) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    /* The muted welcome plays its whole 51.7s before the hero
       rotates on (Jason, Jan 1, 2027) — never cut Teddy off
       at seven seconds. */
    if (cards[index]?.heroAutoplayMuted && !calmHero) {
      const t = setTimeout(() => { if (!document.hidden) setIndex((i) => (i + 1) % cards.length); }, 53000);
      return () => clearTimeout(t);
    }
    const t = setInterval(() => { if (!document.hidden) setIndex((i) => (i + 1) % cards.length); }, 7000);
    return () => clearInterval(t);
  }, [paused, playing, cards, index, tvMode, calmHero]);
  const stopPlaying = useCallback(() => {
    setEnded(false);
    setEndDismissed(false);
    setCountdown(null);
    setPlaying(null);
    requestAnimationFrame(() => playRef.current?.focus({ preventScroll: true }));
  }, []);
  const isPlaying = !!playing?.videoId;
  useEffect(() => {
    if (!isPlaying) return;
    setVideoOpen(true);
    poppedRef.current = false;
    /* Remote Back is browser history: the inline player takes
     * one entry, so Back stops the film and lands back on the
     * hero, never leaving the hub. Closing any other way
     * removes that entry again. */
    window.history.pushState({ wogrTvHero: true }, "");
    const onPop = () => {
      poppedRef.current = true;
      stopPlaying();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        stopPlaying();
      }
    };
    window.addEventListener("popstate", onPop);
    document.addEventListener("keydown", onKey, true);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("keydown", onKey, true);
      if (
        !poppedRef.current &&
        (window.history.state as { wogrTvHero?: boolean } | null)?.wogrTvHero === true
      ) {
        window.history.back();
      }
      setVideoOpen(false);
    };
  }, [isPlaying, stopPlaying]);
  useEffect(() => {
    if (ended && !endDismissed) nextRef.current?.focus({ preventScroll: true });
  }, [ended, endDismissed]);
  const handleNearEnd = (remaining: number) => {
    if (!playing?.next?.videoId || ended || playing.endCardOnEndedOnly) return;
    setEnded(true);
    setCountdown(Math.max(1, Math.ceil(remaining)));
  };
  const handleEnded = () => {
    if (playing?.videoId) lib.finishProgress(playing.videoId);
    if (playing?.next?.videoId) {
      if (ended && countdown !== null) return; // near-end countdown already landing on the next film
      setEnded(true);
      setEndDismissed(false);
      if (!ended) setCountdown(10);
    }
    else stopPlaying();
  };
  const playNext = useCallback(() => {
    if (!playing?.next?.videoId) return;
    beatWatch(playing.next.videoId); beatTvPlay(playing.next.videoId);
    const nextIndex = cards.findIndex((c) => c.videoId === playing.next?.videoId);
    if (nextIndex >= 0) setIndex(nextIndex);
    setStartAt(undefined);
    setPlaying(playing.next);
    setEnded(false);
    setEndDismissed(false);
    setCountdown(null);
    requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
  }, [playing, cards]);
  useEffect(() => {
    if (countdown === null || !ended) return;
    const t = setTimeout(() => {
      if (countdown <= 1) playNext();
      else setCountdown(countdown - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [countdown, ended, playNext]);
  const card = cards[index];
  const autoplayMuted = !!card.heroAutoplayMuted && !!card.videoId && !playing && !calmHero;
  return (
    <section data-tv-hero="true" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} className={`relative h-[68svh] min-h-[520px] w-full overflow-hidden bg-vineyard-950 lg:absolute lg:inset-x-0 lg:top-0 lg:h-[100svh] lg:min-h-[560px] ${playing ? "z-[60]" : "z-0"}`}>
      {cards.map((c, i) => {
        /* Only the showing hero (and, off TV, the next one for
         * the crossfade) is in the DOM — a Fire Stick should not
         * download and composite every hero's full-screen art. */
        const next = (index + 1) % cards.length;
        if (i !== index && (tvMode || i !== next)) return null;
        return (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={c.title} src={c.heroThumb ?? c.thumb ?? `https://i.ytimg.com/vi/${c.videoId}/maxresdefault.jpg`} alt={i === index ? (c.thumbAlt ?? `${c.title} — featured film`) : ""} aria-hidden={i !== index} data-hero-art="clean-no-lettering" loading={i === index ? "eager" : "lazy"} decoding="async" style={{ objectPosition: c.heroPos ?? "50% 50%" }} className={`absolute inset-0 h-full w-full object-cover brightness-[.9] saturate-[.95] transition-opacity duration-[1600ms] ease-in-out motion-reduce:transition-none ${i === index ? "opacity-100" : "opacity-0"}`} />
        );
      })}
      {autoplayMuted && (
        /* Muted welcome motion (Jason, Jan 1, 2027): captions
           carry Teddy's words until the speaker is chosen.
           Pointer-events none and out of the tab order — the
           speaker prompt, Play, Details, and heart are the
           doors. No watch beat fires for muted motion; the
           count stays honest until a person chooses sound. */
        <iframe
          key={`hero-autoplay-${card.videoId}`}
          data-tv-hero-autoplay="muted"
          title=""
          aria-hidden="true"
          tabIndex={-1}
          src={`https://www.youtube-nocookie.com/embed/${card.videoId}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&loop=1&playlist=${card.videoId}&cc_load_policy=1&cc_lang_pref=en&iv_load_policy=3&disablekb=1&fs=0`}
          allow="autoplay; encrypted-media"
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-video w-[max(100%,120.9svh)] max-w-none -translate-x-1/2 -translate-y-1/2 border-0 lg:w-[max(100%,177.78svh)]"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 h-[38svh] bg-gradient-to-t from-[#04101f] via-[#04101f]/45 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
      {!playing && (
      <div key={card.title} className="absolute inset-x-0 top-24 z-10 p-5 transition-opacity duration-700 sm:px-10 lg:top-[16svh] lg:px-16">
        <h2 className="max-w-2xl font-display text-4xl text-balance leading-[1.05] tracking-tight text-cream-100 drop-shadow-lg sm:text-6xl">{card.title}</h2>
        {!card.videoId && card.href && <a href={card.href} data-tv-landing-focus="true" aria-label={`Open — ${card.title}`} className="mt-6 inline-block cursor-pointer rounded-full bg-cream-100 px-9 py-4 text-xl font-bold tracking-tight text-vineyard-950 shadow-xl shadow-black/50 transition-colors duration-200 hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">▶ Open</a>}
        {card.videoId && (() => {
          const prog = lib.progress[card.videoId!];
          const resumable = isResumable(prog);
          const fav = lib.isFavorite(card);
          const start = (from?: number) => { beatWatch(card.videoId!); beatTvPlay(card.videoId!); setEnded(false); setEndDismissed(false); setCountdown(null); setStartAt(from); setPlaying(card); };
          return (
            <span className="mt-6 flex flex-wrap items-center gap-3">
              <button ref={playRef} type="button" {...(autoplayMuted ? {} : { "data-tv-landing-focus": "true" })} data-tv-hero-play="true" onClick={() => start(resumable ? prog?.position : undefined)} aria-label={`${resumable && prog ? `Resume at ${formatClock(prog.position)}` : "Play"} — ${card.title}`} className="cursor-pointer rounded-full bg-cream-100 px-9 py-4 text-xl font-bold tracking-tight text-vineyard-950 shadow-xl shadow-black/50 transition-colors duration-200 hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">▶ Play</button>
              <button type="button" data-tv-details="true" aria-label={`Details — ${card.title}`} onClick={() => lib.openDetails(card)} className="flex min-h-[56px] cursor-pointer items-center bg-transparent px-3 text-lg font-semibold text-cream-100/90 underline decoration-cream-100/50 underline-offset-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] transition-colors hover:text-gold-300 hover:decoration-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">Details</button>
              <button type="button" data-tv-favorite={fav ? "saved" : "save"} aria-pressed={fav} aria-label={fav ? `Remove from favorites — ${card.title}` : `Save to favorites — ${card.title}`} onClick={() => lib.toggleFav(card)} className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-black/55 text-2xl text-gold-300 ring-1 ring-cream-100/35 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300"><span aria-hidden="true">{fav ? "♥" : "♡"}</span></button>
              {autoplayMuted && (
                <button type="button" data-tv-landing-focus="true" data-tv-hero-speaker="true" onClick={() => start(undefined)} aria-label={`Turn the sound on — hear ${card.title} from the beginning`} className="flex min-h-[56px] cursor-pointer touch-manipulation items-center gap-2 rounded-full bg-gold-300 px-6 text-lg font-bold text-vineyard-950 shadow-xl shadow-black/50 ring-1 ring-cream-100/40 transition-colors hover:bg-cream-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                  <span aria-hidden="true">🔊</span> Tap for sound
                </button>
              )}
            </span>
          );
        })()}
      </div>
      )}
      {playing?.videoId && (
        /* In-place hero player: fills the hero itself, above the
           shelves' overlap (section z rises while playing). No
           filter on any ancestor — the Dec 27 black-picture
           lesson. WatchPlayer, not a plain iframe, so the watch
           counts honestly. */
        <div data-tv-hero-player="in-place" className="absolute inset-0 z-20 bg-black">
          <WatchPlayer seekControls chapters={playing.chapters} key={`${playing.videoId}-${startAt ?? 0}`} videoId={playing.videoId} title={playing.title} startSeconds={startAt} onProgress={(pos, dur) => lib.recordProgress(playing, pos, dur)} onNearEnd={handleNearEnd} onEnded={handleEnded} />
          {/* pointer-events-none veil, real doors re-enable:
              the gradient must never swallow player taps. */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/75 to-transparent p-3 sm:gap-4 sm:p-5 sm:px-10">
            <p className="min-w-0 truncate pt-1.5 font-display text-base font-bold tracking-tight text-cream-100 drop-shadow-lg sm:pt-2 sm:text-2xl">{playing.title}</p>
            <span className="flex shrink-0 items-center gap-2">
              <a href={`https://www.youtube.com/watch?v=${playing.videoId}`} target="_blank" rel="noopener noreferrer" onClick={() => beatWatch(playing.videoId!)} className="pointer-events-auto flex min-h-[44px] cursor-pointer touch-manipulation items-center rounded-full bg-black/60 px-3.5 text-sm font-semibold text-cream-100 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 sm:min-h-[48px] sm:px-5 sm:text-base"><span className="hidden sm:inline">Open in YouTube&nbsp;</span><span className="sm:hidden">YouTube&nbsp;</span><span aria-hidden="true">↗</span></a>
              <button ref={closeRef} type="button" onClick={stopPlaying} aria-label={`Close film — ${playing.title}`} className="pointer-events-auto min-h-[44px] cursor-pointer touch-manipulation rounded-full bg-cream-100 px-4 text-sm font-bold text-vineyard-950 shadow-xl shadow-black/50 transition duration-200 hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 sm:min-h-[48px] sm:px-6 sm:text-base">✕ Close</button>
            </span>
          </div>
          {ended && !endDismissed && playing.next?.videoId && (
            <div data-tv-end-card="next-in-series" className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 p-6">
              <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-vineyard-900 shadow-2xl shadow-black/70 ring-1 ring-gold-300/40">
                {(playing.next.heroThumb ?? playing.next.thumb) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={playing.next.heroThumb ?? playing.next.thumb} alt={playing.next.thumbAlt ?? `${playing.next.title} — next film art`} className="aspect-[21/9] max-h-[34dvh] w-full object-cover" />
                )}
                <div className="p-6 sm:p-8">
                  <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold-300">Up Next</p>
                  <h3 className="mt-2 font-display text-3xl font-bold tracking-tight text-cream-100 sm:text-4xl">{playing.next.title}</h3>
                  <p className="mt-2 text-lg leading-relaxed text-cream-100/85">{playing.next.note}</p>
                  {countdown !== null && (
                    <p data-tv-end-card-countdown="true" aria-live="polite" className="mt-2 text-lg font-semibold text-gold-300">
                      Playing next in {countdown}… press Cancel or Back to stay here.
                    </p>
                  )}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button ref={nextRef} type="button" data-tv-end-card-next="true" onClick={playNext} aria-label={`Play next here in the app — ${playing.next.title}`} className="min-h-[56px] cursor-pointer rounded-full bg-cream-100 px-8 text-xl font-bold text-vineyard-950 shadow-xl shadow-black/50 transition-colors duration-200 hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">▶ Watch now</button>
                    {countdown !== null && (
                      <button type="button" data-tv-end-card-cancel="true" onClick={() => setCountdown(null)} className="min-h-[56px] cursor-pointer rounded-full bg-black/50 px-6 text-lg font-semibold text-cream-100 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">Cancel countdown</button>
                    )}
                    <button type="button" data-tv-end-card-keep-watching="true" onClick={() => { setEndDismissed(true); setCountdown(null); }} className="min-h-[56px] cursor-pointer rounded-full bg-black/50 px-6 text-lg font-semibold text-cream-100 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">Not now</button>
                    <button type="button" onClick={stopPlaying} className="min-h-[56px] cursor-pointer rounded-full bg-black/50 px-6 text-lg font-semibold text-cream-100 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">Back to Jesus TV</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function TvShelfRow({ heading, cards, removable }: { heading: string; cards: TvCard[]; removable?: boolean }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const updateRaf = useRef(0);
  const update = () => {
    /* rAF-throttled (Fire Stick pass): onScroll fires per
     * frame; two setStates per event re-rendered the whole row
     * while it was trying to scroll. */
    if (updateRaf.current) return;
    updateRaf.current = requestAnimationFrame(() => {
      updateRaf.current = 0;
      const el = rowRef.current;
      if (!el) return;
      setCanLeft(el.scrollLeft > 8);
      setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
    });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const page = (dir: 1 | -1) => {
    const el = rowRef.current;
    /* Instant on TV: smooth shelf glides stutter on Silk. */
    const tv = document.documentElement.classList.contains("tv-mode");
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: tv ? "auto" : "smooth" });
  };
  // Arrows sit ABOVE the cards (z-50) and never scale/shift on
  // hover: the card underneath grows on hover, so any arrow
  // movement reads as an earthquake and the press lands on the
  // film (Jason, Dec 27). Color-only transition, no transform.
  const arrowCls =
    "tv-shelf-arrow pointer-events-auto absolute top-1/2 z-50 hidden h-14 w-14 sm:flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/70 text-3xl font-bold text-cream-100 shadow-xl shadow-black/60 ring-1 ring-cream-100/30 backdrop-blur transition-colors duration-150 hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 disabled:pointer-events-none disabled:opacity-0";
  const arrowPress = (dir: 1 | -1) => (e: React.SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
    page(dir);
  };
  return (
    // pointer-events-auto restores this row inside the
    // pointer-events-none shelves wrapper (see below): the row
    // itself takes clicks, the transparent space over the hero
    // does not.
    <section className="pointer-events-auto relative mt-10 first:mt-0">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:gap-4">
        <h2 className="relative z-20 font-display text-2xl tracking-tight text-cream-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-4xl">
          {heading}
        </h2>
        <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.18em] text-sage-300 sm:text-sm">
          {cards.length} titles
        </span>
        <span className="hidden text-sm text-sage-300/80 sm:inline" aria-hidden="true">‹ › scroll sideways</span>
      </div>
      <div className="relative">
        <button type="button" aria-label={`Scroll ${heading} left`} disabled={!canLeft} onPointerDown={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()} onClick={arrowPress(-1)} className={`${arrowCls} left-1`}>‹</button>
        <button type="button" aria-label={`Scroll ${heading} right`} disabled={!canRight} onPointerDown={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()} onClick={arrowPress(1)} className={`${arrowCls} right-1`}>›</button>
        {/* Sideways row: generous end padding so the last card
            scrolls fully into view, never cut off at the edge. */}
        <div
          ref={rowRef}
          onScroll={update}
          data-tv-row="sideways-scroll"
          className="mt-4 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto overflow-y-hidden scroll-px-1 px-1 py-4 [scrollbar-width:thin] sm:mt-5 sm:gap-5 sm:scroll-px-16 sm:px-16 sm:py-7"
        >
          {cards.map((c) => (
            <div
              key={c.title}
              className="w-56 shrink-0 snap-start sm:w-72 lg:w-80"
              onFocus={(e) => { if ((e.target as HTMLElement).closest(".tv-card-overlay-btn")) return; const tv = document.documentElement.classList.contains("tv-mode"); e.currentTarget.scrollIntoView({ behavior: tv ? "auto" : "smooth", block: "nearest", inline: "nearest" }); }}
            >
              <TvCardItem card={c} removable={removable} />
            </div>
          ))}
          <div aria-hidden="true" className="w-10 shrink-0" />
        </div>
      </div>
    </section>
  );
}

export default function TvHubShelves({
  shelves,
  topShelves,
  hero,
  welcomeSection,
  verseSection,
  verseFilms,
  journeys,
}: {
  shelves: { heading: string; cards: TvCard[] }[];
  /** Newly seated shelves (Jason, Jan 1, 2027): "move the new
   *  stuff up to the top underneath New This Week" — rendered
   *  directly under New This Week, before Search, so the fresh
   *  library is what a visitor meets first. Each film still
   *  stands once; these shelves are not repeated below. */
  topShelves?: { heading: string; cards: TvCard[] }[];
  hero?: TvCard[];
  /** Welcome for new visitors (Jason, Jan 1, 2027): rendered
   *  first in the shelves column, before Search. */
  welcomeSection?: ReactNode;
  /** Series orders (videoIds) for Up Next wiring (Jason,
   *  Dec 31, 2026): a finished film offers the next one. */
  journeys?: string[][];
  /** Verse of the Day (Jason, Dec 29, 2026): a classy quiet
   *  section under Search, before the shelves — families meet
   *  today's verse first, then the films. */
  verseSection?: ReactNode;
  /** Films on today's verse's own chapter, when the catalog
   *  has them; empty means the verse stands alone. */
  verseFilms?: TvCard[];
}) {
  const fingerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [queryInput, setQueryInput] = useState("");
  /* Debounced search (Fire Stick pass): each keystroke used to
   * re-render every shelf; the input stays instant, the filter
   * settles 200ms after typing stops. */
  useEffect(() => {
    const t = setTimeout(() => setQuery(queryInput), 200);
    return () => clearTimeout(t);
  }, [queryInput]);
  const [details, setDetails] = useState<TvCard | null>(null);
  const [detailsPlay, setDetailsPlay] = useState<{ card: TvCard; start?: number } | null>(null);
  useEffect(() => { if (detailsPlay?.card.videoId) { window.dispatchEvent(new CustomEvent("wogr:tv-playing", { detail: true })); return () => { window.dispatchEvent(new CustomEvent("wogr:tv-playing", { detail: false })); }; } }, [detailsPlay]);
  const openDetails = useCallback((c: TvCard) => setDetails(c), []);
  const lib = useTvLibraryState(openDetails);
  const detailsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!details) return;
    detailsRef.current?.focus();
    let popped = false;
    window.history.pushState({ wogrTvDetails: true }, "");
    const onPop = () => { popped = true; setDetails(null); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); setDetails(null); }
    };
    window.addEventListener("popstate", onPop);
    document.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("keydown", onKey, true);
      if (!popped && (window.history.state as { wogrTvDetails?: boolean } | null)?.wogrTvDetails === true) {
        window.history.back();
      }
    };
  }, [details]);
  useEffect(() => {
    // Small elegant finger ONLY over clickable things; the
    // plain native arrow everywhere else (Jason, Dec 27).
    const CLICKABLE = 'a[href], button:not([disabled]), [role="button"], input, select, textarea, label[for], summary, [data-tv-clickable]';
    const move = (e: MouseEvent) => {
      /* Fire Stick pass: the TV pointer fires mousemove
       * constantly; closest()+transform per event is pure cost
       * there, and the gold ring already shows selection. */
      if (document.documentElement.classList.contains("tv-mode")) return;
      const el = fingerRef.current;
      if (!el) return;
      const over = !!(e.target as Element | null)?.closest?.(CLICKABLE);
      document.body.classList.toggle("tv-over-clickable", over);
      el.style.opacity = over ? "1" : "0";
      el.style.transform = `translate(${e.clientX - 10}px, ${e.clientY - 2}px) scale(${over ? 1 : 0.85})`;
    };
    const hide = () => {
      if (fingerRef.current) fingerRef.current.style.opacity = "0";
      document.body.classList.remove("tv-over-clickable");
    };
    window.addEventListener("mousemove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", hide);
    return () => { window.removeEventListener("mousemove", move); document.documentElement.removeEventListener("mouseleave", hide); hide(); };
  }, []);

  const allCards = useMemo(() => {
    const seen = new Map<string, TvCard>();
    for (const c of [...(hero ?? []), ...(verseFilms ?? []), ...(topShelves ?? []).flatMap((sh) => sh.cards), ...shelves.flatMap((sh) => sh.cards)]) {
      if (!seen.has(cardKey(c))) seen.set(cardKey(c), c);
    }
    return [...seen.values()];
  }, [hero, shelves, topShelves, verseFilms]);
  const byKey = useMemo(() => new Map(allCards.map((c) => [cardKey(c), c])), [allCards]);
  const continueCards = Object.values(lib.progress)
    .filter(isResumable)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map((p) => byKey.get(p.videoId) ?? { videoId: p.videoId, title: p.title, note: p.note ?? "", thumb: p.thumb, vertical: p.vertical });
  const favoriteCards = lib.favorites
    .map((f) => byKey.get(f.key) ?? { videoId: f.videoId, href: f.href, title: f.title, note: f.note ?? "", thumb: f.thumb, vertical: f.vertical })
    .filter((c) => c.videoId || c.href);
  /* New This Week (Jason, Dec 31, 2026): real publish dates,
   * seven-day window, ages off by date on its own. */
  const newCards = allCards
    .filter((c) => c.videoId && isNewThisWeek(c.publishedAt))
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  const q = query.trim().toLowerCase();
  const results = q
    ? allCards.filter((c) => `${c.title} ${c.note} ${c.passage ?? ""}`.toLowerCase().includes(q))
    : [];
  /* Up Next series wiring (Jason, Dec 31, 2026): every series
   * film offers the next in its Journey order when it ends —
   * Enoch chapters and book overviews alike — even where the
   * shelf data named no explicit next. */
  const withNext = (card: TvCard): TvCard => resolveNext(card, byKey, journeys);
  const [showShortcuts, setShowShortcuts] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === "TEXTAREA" || t.isContentEditable ||
        (t.tagName === "INPUT" && (t as HTMLInputElement).type !== "range"));
      if (typing) return;
      if (e.key === "?") { e.preventDefault(); setShowShortcuts((v) => !v); }
      if (e.key === "Escape") setShowShortcuts(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  const detailsProg = details?.videoId ? lib.progress[details.videoId] : undefined;
  const detailsResumable = isResumable(detailsProg);

  return (
    <TvLibraryContext.Provider value={lib}>
    <div className="tv-finger-cursor relative" data-tv-build="tv-remote-fast-forward-rewind-seek-2026-12-28">
      <div ref={fingerRef} aria-hidden="true" className="tv-finger-dot pointer-events-none fixed left-0 top-0 z-[9999] opacity-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.55)] transition-opacity duration-150 will-change-transform">
        <svg data-cursor="index-finger-pointer" width="32" height="32" viewBox="0 0 44 44" fill="#ffffff" stroke="#1a2e22" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d="M11 20 V34 a6 6 0 0 0 6 6 h10 a7 7 0 0 0 7-7 V21" /><path d="M11.5 27 L5.2 20.8 a3.4 3.4 0 0 1 4.6-4.9 L14 20" /><path d="M11 22 V6.5 a3.5 3.5 0 0 1 7 0 V20" /><path d="M18 20 v-3.2 a3.4 3.4 0 0 1 6.8 0 V20" /><path d="M24.8 20 v-2.2 a3.1 3.1 0 0 1 6.2 0 V21" /><path d="M31 21 v-1 a2.7 2.7 0 0 1 5.4 0 v4" /></svg>
      </div>
      {hero && <TvHero cards={hero.map((c) => withNext(c))} />}
      {/* pointer-events-none wrapper: see hero Play lesson above. */}
      <div data-shelves-over-hero-lower-third="true" className="pointer-events-none relative z-40 px-4 pt-10 sm:px-10 lg:px-16 lg:pt-[60svh]">
        {welcomeSection}
        {/* Videos at the top (Jason, Jan 1, 2027): New This Week
            sits directly under the welcome, before Search, so a
            new visitor sees fresh films first. Hidden while
            searching so results stay clean. */}
        {!q && newCards.length > 0 && (
          <div data-tv-new-this-week="true">
            <TvShelfRow heading="New This Week" cards={newCards.map((c) => ({ ...withNext(c), hideReadDoor: true }))} />
          </div>
        )}
        {/* The new stuff up top (Jason, Jan 1, 2027): the
            newly seated canon shelves sit directly underneath
            New This Week, before Search. Hidden while searching
            so results stay clean, same as New This Week. */}
        {!q && topShelves && topShelves.length > 0 && (
          <div data-tv-top-shelves="true">
            {topShelves.map((shelf) => (
              <TvShelfRow key={shelf.heading} heading={shelf.heading} cards={shelf.cards.map((c) => withNext(c))} />
            ))}
          </div>
        )}
        <section data-tv-search="true" className="pointer-events-auto relative">
          <label htmlFor="tv-search" className="font-display text-2xl tracking-tight text-cream-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-4xl">
            Search Jesus TV
          </label>
          <div className="mt-4 flex max-w-2xl items-center gap-3">
            <input
              id="tv-search"
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Book, chapter, or film — try Enoch, Luke, praise…"
              aria-label="Search Jesus TV by book, chapter, or film"
              className="min-h-[56px] w-full min-w-0 rounded-full bg-black/65 px-5 text-base text-cream-100 ring-1 ring-cream-100/35 placeholder:text-cream-100/55 focus:outline-none focus:ring-4 focus:ring-gold-300 sm:min-h-[60px] sm:px-6 sm:text-xl"
            />
            <button type="button" data-tv-shortcuts-button="true" onClick={() => setShowShortcuts(true)}
              aria-label="Show keyboard and remote shortcuts"
              className="min-h-[56px] shrink-0 cursor-pointer rounded-full bg-black/65 px-5 text-base font-semibold text-cream-100 ring-1 ring-cream-100/35 transition-colors motion-reduce:transition-none hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 sm:min-h-[60px]">
              ⌨ Shortcuts
            </button>
            {queryInput && (
              <button type="button" onClick={() => { setQueryInput(""); setQuery(""); }} className="min-h-[60px] shrink-0 cursor-pointer rounded-full bg-cream-100 px-6 text-lg font-bold text-vineyard-950 transition-colors hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                Clear
              </button>
            )}
          </div>
          {q && (
            <p aria-live="polite" className="mt-3 text-lg text-cream-100/90">
              {results.length === 0
                ? `Nothing found for “${query.trim()}” yet — try a book name like Genesis or John.`
                : `${results.length} ${results.length === 1 ? "title" : "titles"} found for “${query.trim()}”.`}
            </p>
          )}
        </section>
        {q ? (
          results.length > 0 && <TvShelfRow heading="Search results" cards={results.map((c) => withNext(c))} />
        ) : (
          <>
            {/* Continue Watching where Continue the Journey was,
                above the scripture card (Jason, Jan 1, 2027):
                one resume shelf, no duplicate Journey aisle.
                Series orders still wire Up Next via withNext. */}
            {continueCards.length > 0 && (
              <div data-tv-continue-watching="true">
                <TvShelfRow heading="Continue Watching" cards={continueCards.map((c) => withNext(c))} removable />
              </div>
            )}
            {verseSection}
            {verseFilms && verseFilms.length > 0 && (
              <TvShelfRow heading="Watch With Today's Verse" cards={verseFilms.map((c) => withNext(c))} />
            )}
            {favoriteCards.length > 0 && (
              <TvShelfRow heading="Your Favorites" cards={favoriteCards.map((c) => withNext(c))} />
            )}
            {shelves.map((shelf) => (
              <TvShelfRow key={shelf.heading} heading={shelf.heading} cards={shelf.cards.map((c) => withNext(c))} />
            ))}
          </>
        )}
      </div>
      {showShortcuts && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4" onClick={() => setShowShortcuts(false)}>
          <div role="dialog" aria-modal="true" aria-label="Keyboard and remote shortcuts" data-tv-shortcuts="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-vineyard-900 p-6 shadow-2xl shadow-black/70 ring-1 ring-gold-300/40 sm:p-8">
            <h3 className="font-display text-3xl font-bold tracking-tight text-cream-100">Shortcuts</h3>
            <ul className="mt-4 space-y-2 text-lg leading-relaxed text-cream-100/90">
              <li><strong className="text-gold-300">Arrows</strong> — move the gold ring</li>
              <li><strong className="text-gold-300">OK / Enter</strong> — select and play</li>
              <li><strong className="text-gold-300">Space or K</strong> — play / pause</li>
              <li><strong className="text-gold-300">← →</strong> in a film — seek 10 seconds</li>
              <li><strong className="text-gold-300">J / L</strong> — back / forward 15 seconds</li>
              <li><strong className="text-gold-300">0–9</strong> — jump through the film</li>
              <li><strong className="text-gold-300">M</strong> — mute · <strong className="text-gold-300">F</strong> — fullscreen</li>
              <li><strong className="text-gold-300">Back / Escape</strong> — return</li>
              <li><strong className="text-gold-300">?</strong> — this list, any time</li>
            </ul>
            <button type="button" autoFocus onClick={() => setShowShortcuts(false)}
              className="mt-6 min-h-[52px] cursor-pointer rounded-full bg-cream-100 px-7 text-lg font-bold text-vineyard-950 shadow-xl transition-colors hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
              Close
            </button>
          </div>
        </div>
      )}
      {details && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4" onClick={() => setDetails(null)}>
          <div
            ref={detailsRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Details — ${details.title}`}
            data-tv-details-panel="true"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-vineyard-900 shadow-2xl shadow-black/70 ring-1 ring-gold-300/40 focus:outline-none"
          >
            {(details.heroThumb ?? details.thumb) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={details.heroThumb ?? details.thumb} alt={details.thumbAlt ?? `${details.title} — film art`} className="aspect-[21/9] max-h-[34dvh] w-full object-cover" />
            )}
            <div className="p-6 sm:p-8">
              <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold-300">
                {details.passage ?? (details.title.includes(" — ") ? details.title.split(" — ").slice(1).join(" — ") : "Jesus TV")}
                {details.duration ? ` · ${details.duration}` : ""}
                {detailsResumable && detailsProg ? ` · ${formatClock(detailsProg.position)} of ${formatClock(detailsProg.duration)} watched` : ""}
              </p>
              <h3 className="mt-2 font-display text-3xl font-bold tracking-tight text-cream-100 sm:text-4xl">{details.title}</h3>
              <p className="mt-3 text-lg leading-relaxed text-cream-100/90">{details.note}</p>
              {detailsResumable && detailsProg && (
                <span aria-hidden="true" data-tv-progress-bar="true" className="mt-4 block h-2 overflow-hidden rounded-full bg-cream-100/20">
                  <span className="block h-full rounded-full bg-gold-300" style={{ width: `${progressPercent(detailsProg)}%` }} />
                </span>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {details.videoId && (
                  <button type="button" data-tv-details-play="true" onClick={() => { setDetailsPlay({ card: details, start: detailsResumable ? detailsProg?.position : undefined }); setDetails(null); }} className="min-h-[56px] cursor-pointer rounded-full bg-cream-100 px-8 text-xl font-bold text-vineyard-950 shadow-xl transition-colors duration-200 hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                    {detailsResumable && detailsProg ? `▶ Resume ${formatClock(detailsProg.position)}` : "▶ Play here"}
                  </button>
                )}
                {details.videoId && detailsResumable && (
                  <button type="button" onClick={() => { setDetailsPlay({ card: details }); setDetails(null); }} className="min-h-[56px] cursor-pointer rounded-full bg-black/50 px-6 text-lg font-semibold text-cream-100 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                    Play from beginning
                  </button>
                )}
                {details.readHref && !details.hideReadDoor && (
                  <a href={details.readHref} data-tv-read-along="true" aria-label={`${details.readLabel ?? "Read along"} — ${details.title}`} className="flex min-h-[56px] items-center rounded-full bg-black/50 px-6 text-lg font-semibold text-cream-100 ring-1 ring-gold-300/40 transition-colors motion-reduce:transition-none hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                    {details.readLabel ?? "Read along"} →
                  </a>
                )}
                {!details.videoId && details.href && (
                  <Link href={details.href} className="flex min-h-[56px] items-center rounded-full bg-cream-100 px-8 text-xl font-bold text-vineyard-950 shadow-xl transition-colors duration-200 hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                    ▶ Open chapter
                  </Link>
                )}
                <button type="button" data-tv-favorite={lib.isFavorite(details) ? "saved" : "save"} aria-pressed={lib.isFavorite(details)} onClick={() => lib.toggleFav(details)} className="min-h-[56px] cursor-pointer rounded-full bg-black/50 px-6 text-lg font-semibold text-gold-300 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                  {lib.isFavorite(details) ? "♥ In favorites" : "♡ Save to favorites"}
                </button>
                {details.videoId && (
                  <a href="#tv-fellowship" data-tv-comments-door="true" onClick={(e)=>{e.preventDefault();document.getElementById("tv-fellowship")?.scrollIntoView({behavior:"smooth",block:"start"});}} className="flex min-h-[56px] cursor-pointer items-center bg-transparent px-3 text-lg font-semibold text-gold-200 underline decoration-gold-300/60 underline-offset-4 transition-colors hover:text-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                    Amen &amp; comments ↓
                  </a>
                )}
                <button type="button" onClick={() => setDetails(null)} className="min-h-[56px] cursor-pointer rounded-full bg-black/50 px-6 text-lg font-semibold text-cream-100 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300">
                  Back
                </button>
              </div>
              {details.videoId && <TvCommunity videoId={details.videoId} title={details.title} />}
            </div>
          </div>
        </div>
      )}
      {detailsPlay?.card.videoId && (
        <VideoChoiceModal
          onClose={() => setDetailsPlay(null)}
          videoId={detailsPlay.card.videoId}
          title={detailsPlay.card.title}
          youtubeUrl={`https://www.youtube.com/watch?v=${detailsPlay.card.videoId}`}
          vertical={detailsPlay.card.vertical}
          startSeconds={detailsPlay.start}
          onProgress={(vid, pos, dur) => lib.recordProgress(vid === detailsPlay.card.videoId ? detailsPlay.card : (detailsPlay.card.next ?? detailsPlay.card), pos, dur)}
          onEnded={(vid) => lib.finishProgress(vid)}
          onPlay={beatTvPlay}
          chapters={detailsPlay.card.chapters}
          readHref={detailsPlay.card.hideReadDoor ? undefined : detailsPlay.card.readHref}
          readLabel={detailsPlay.card.hideReadDoor ? undefined : detailsPlay.card.readLabel}
          community
          endCardOnEndedOnly={detailsPlay.card.endCardOnEndedOnly}
          endCard={toEndCard(detailsPlay.card.next)}
        />
      )}
    </div>
    </TvLibraryContext.Provider>
  );
}
