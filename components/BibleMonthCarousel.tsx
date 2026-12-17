"use client";

import { useEffect, useState } from "react";
import YouTubeThumb from "./YouTubeThumb";
import { useVideoChoice, VideoChoiceModal } from "./VideoChoice";
import { JOURNEY_WATCH, type JourneyWatchEntry } from "./BibleMonth";
import snapshot from "@/data/shorts-snapshot.json";

/**
 * The Global Bible Month mini carousel (Jason, Dec 16, 2026:
 * "a little mini carousel on the app so that people can still
 * see global Bible month videos").
 *
 * The Christmas dressing leads the homepage for the season, and
 * the full Global Bible Month section rests underneath for its
 * January return — but the month's films should stay one swipe
 * away meanwhile. This is that shelf: one compact horizontal
 * carousel of the journey's Shorts, resting directly below the
 * Christmas section. Nothing above it moved; the full section
 * (components/BibleMonth.tsx) stands exactly as it stood.
 *
 * The videos are the month's own list — JOURNEY_WATCH, the one
 * day → video list the full section's "Watch the journey" row
 * reads — so the two can never disagree, and only published
 * days stand here (Day 28 was never published and is not in the
 * list; a tile for an unpublished video would be a lie). Day 1
 * carries its pair, the Introduction and the Mark 1 Short,
 * exactly as the journey row has always shown them.
 *
 * Titles are NOT written in this file either: each card's title
 * is read from the same sources the Shorts shelf itself uses —
 * the /api/shorts feed, whose fallback is the checked-in shorts
 * snapshot — so this row can never drift from the shelf's real
 * titles. An entry whose id resolves to no title in either
 * source simply doesn't render.
 *
 * A card's tap is the app's one video door (VideoChoice: the
 * film plays here in the app, "Open in YouTube" resting beside
 * it), the same door every other film tile on this page opens.
 * The row scrolls sideways with snap — no autoplay, no motion
 * of its own; the only movement is the visitor's swipe.
 */

/** Titles from the checked-in snapshot — the shelf's own
 * fallback source (ShortsGrid reads the same file), so the row
 * renders true titles even before the feed answers. */
const SNAPSHOT_TITLES: Record<string, string> = Object.fromEntries(
  (snapshot as { items: { id: string; title: string }[] }).items.map(
    (s) => [s.id, s.title],
  ),
);

/**
 * One carousel card — the journey tile's smaller sibling: the
 * same real thumbnail YouTube serves, the same gold play bubble,
 * the same tap, with the day label riding above the title. The
 * thumbnail image itself is decorative (alt="") because the
 * button's aria-label names the film whole.
 */
function CarouselTile({
  label,
  id,
  title,
}: JourneyWatchEntry & { title: string }) {
  const choice = useVideoChoice();

  return (
    <>
      <button
        type="button"
        onClick={choice.openChoice}
        aria-haspopup="dialog"
        aria-label={`Watch here in the app — ${label}: ${title}`}
        className="group block w-28 shrink-0 snap-start cursor-pointer text-left sm:w-32"
      >
        <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-gold-500/15 bg-vineyard-900">
          <YouTubeThumb id={id} />
          <div className="absolute inset-0 bg-gradient-to-t from-vineyard-950/80 via-transparent to-transparent" />
          <span
            aria-hidden="true"
            className="watch-bubble-glow absolute top-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full border border-gold-400/70 bg-vineyard-900 shadow-lg transition-transform duration-300 group-hover:scale-110"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 ml-0.5"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M8 5.5v13l11-6.5-11-6.5z"
                fill="var(--color-gold-400)"
              />
            </svg>
          </span>
        </div>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-gold-300">
          {label}
        </p>
        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-sage-300 group-hover:text-gold-300">
          {title}
        </p>
      </button>
      {choice.open && (
        <VideoChoiceModal
          onClose={choice.closeChoice}
          videoId={id}
          title={title}
          youtubeUrl={`https://www.youtube.com/shorts/${id}`}
          vertical
        />
      )}
    </>
  );
}

export default function BibleMonthCarousel() {
  // Card titles: the snapshot's titles stand first (the shelf's
  // own fallback source), then the shelf's live source —
  // /api/shorts — speaks over them wherever it names a title.
  const [cardTitles, setCardTitles] =
    useState<Record<string, string>>(SNAPSHOT_TITLES);
  useEffect(() => {
    fetch("/api/shorts")
      .then((r) => r.json())
      .then((d) => {
        const items = (d.items ?? []) as { id: string; title: string }[];
        if (items.length === 0) return;
        setCardTitles((prev) => {
          const next = { ...prev };
          for (const item of items) {
            if (item.id && item.title) next[item.id] = item.title;
          }
          return next;
        });
      })
      .catch(() => {
        /* the snapshot titles already stand — the row keeps them */
      });
  }, []);
  // The journey, in JOURNEY_WATCH order. An entry with no
  // resolved title doesn't render.
  const cards = JOURNEY_WATCH.flatMap((entry) => {
    const title = cardTitles[entry.id];
    return title ? [{ ...entry, title }] : [];
  });
  if (cards.length === 0) return null;
  return (
    <section
      aria-label="Global Bible Month — watch the journey, last month's daily Shorts"
      className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 sm:pt-12"
    >
      <p className="text-center text-sm font-semibold uppercase tracking-[0.22em] text-gold-300">
        Global Bible Month · November 2026
      </p>
      <h2 className="mt-3 text-center font-display text-2xl text-cream-50 sm:text-3xl">
        Watch the Journey
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-center text-sage-200">
        Last month, all over the world, believers opened God&rsquo;s
        Word every day — one chapter a day. Every day&rsquo;s Short
        is here: swipe through the journey and watch.
      </p>
      <div className="-mx-4 mt-6 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        <div
          className="flex snap-x snap-mandatory gap-3"
          style={{ width: "max-content" }}
        >
          {cards.map((v) => (
            <CarouselTile
              key={v.id}
              label={v.label}
              id={v.id}
              title={v.title}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
