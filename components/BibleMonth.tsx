"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import YouTubeThumb from "./YouTubeThumb";
import { useVideoChoice, VideoChoiceModal } from "./VideoChoice";
import snapshot from "@/data/shorts-snapshot.json";

/**
 * Global Bible Month — the homepage's November dressing (Jason,
 * Nov 9, 2026: "Banner + a Global Bible Month section").
 *
 * Two pieces, one calendar: a slim banner above everything on the
 * homepage, and a section under the hero carrying all thirty day
 * doors. Both were dated by the visitor's day in America/New_York,
 * the house's calendar day (the same derivation as
 * lib/heartbeat-date.ts): they rendered only during November
 * 1–30, 2026 and took themselves down on December 1, as built.
 * Jason's ruling (Dec 3, 2026): "Put global Bible month stuff
 * back on the app" — the completed month now stands year-round
 * in its November 30 state, Day 30 of 30, all thirty doors open
 * and the journey row as it stood. Nothing was redesigned; the
 * calendar below simply answers 30 once the month has run.
 * His wording ruling the same day: it is December now and
 * November was last month, so the copy speaks of the month as
 * finished — "last month," the world "opened the Word" — never
 * as today. The calendar still answers 30 once the month has
 * run, but 30 now names the journey's final day, not the
 * visitor's today.
 *
 * The day is computed here on the client, never at build time:
 * these pieces mount empty and fill in once the browser knows its
 * New York date. Before mount (and before the month began) they
 * render nothing at all.
 *
 * The journey: Days 1–16 walk the Gospel of Mark, chapters 1–16;
 * Days 17–30 walk Acts, chapters 1–14 (Jason's ruling, Nov 17,
 * 2026 — the back half switched from 1 Corinthians to Acts).
 * Acts 15–28 finishes in December, after this dressing takes
 * itself down. Every door opens its chapter right here in the
 * app — /book/<slug>/<chapter-1>, the reader's zero-based
 * chapter pattern, the same one the hero's own doors use
 * (/book/mark/0 is Mark chapter 1; /book/acts/0 is Acts 1,
 * Day 17's door).
 *
 * Under the doors, the section also carries the days' Shorts —
 * "Watch the journey" (Jason, Nov 9, 2026; finished-journey
 * wording, Dec 3, 2026) — paired with the chapters they came
 * from. See JOURNEY_WATCH below for the day → video list and how
 * a new day joins it.
 */

interface BibleMonthDay {
  day: number;
  book: string;
  slug: string;
  chapter: number;
  href: string;
}

const DAYS: BibleMonthDay[] = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const inMark = day <= 16;
  const chapter = inMark ? day : day - 16;
  const slug = inMark ? "mark" : "acts";
  return {
    day,
    book: inMark ? "Mark" : "Acts",
    slug,
    chapter,
    href: `/book/${slug}/${chapter - 1}`,
  };
});

/**
 * "Watch the journey" — the month's daily Shorts, paired
 * with the day doors above (Jason, Nov 9, 2026). ONE explicit
 * day → video list: a future day joins by appending ONE entry
 * here the night it publishes — never before, because a tile for
 * an unpublished video would be a lie. (Day 1 carries two: the
 * Introduction and the Mark 1 Scripture Short, the double-barrel
 * pair it published with.)
 *
 * Only the day label and the video id live here. Titles are NOT
 * written in this file: each tile's title is read from the same
 * sources the Shorts shelf itself uses — the /api/shorts feed,
 * whose fallback is the checked-in shorts snapshot — so this row
 * can never drift from the shelf's real titles. An entry whose id
 * resolves to no title in either source simply doesn't render.
 */
export interface JourneyWatchEntry {
  label: string;
  id: string;
}

/** Exported (Dec 16, 2026) so the homepage's mini carousel
 * (components/BibleMonthCarousel.tsx) reads the SAME one list —
 * the month's videos are named in exactly one place, and a day
 * joins both rows the night it publishes by appending here. */
export const JOURNEY_WATCH: JourneyWatchEntry[] = [
  { label: "Day 1 · Introduction", id: "8HU2j8BNS-Q" },
  { label: "Day 1 · Mark 1", id: "rBf6RS0zTkE" },
  { label: "Day 2", id: "1u9emv-xPqI" },
  { label: "Day 3", id: "fqsojvm1Axk" },
  { label: "Day 4", id: "2v8VP221s8E" },
  { label: "Day 5", id: "sUAY9Z6fvOE" },
  { label: "Day 6", id: "RqHiCNlbxeE" },
  { label: "Day 7", id: "98Uw2biCECE" },
  { label: "Day 8", id: "lPpuObQFH1U" },
  { label: "Day 9", id: "okKk95jr2I8" },
  { label: "Day 10", id: "Vsie10QVSsI" },
  { label: "Day 11", id: "ePjfQ3mJilI" },
  { label: "Day 12", id: "2XEMaV6m8AU" },
  { label: "Day 13", id: "uaaJAAjNxPo" },
  { label: "Day 14", id: "DJ5OKn1yPQo" },
  { label: "Day 15", id: "VYikIt80Cus" },
  { label: "Day 16", id: "Uz1tL3aYcnE" },
  { label: "Day 17", id: "w7JAqE4fe9Y" },
  { label: "Day 18", id: "M6HSE93LxbY" },
  { label: "Day 19", id: "HDetqtn1um4" },
  { label: "Day 20", id: "mqqCg3zjxYs" },
  { label: "Day 21", id: "RA6v1dT-RxU" },
  { label: "Day 22", id: "3v336XEwJqg" },
  { label: "Day 23", id: "o5TvvKVZHYA" },
  { label: "Day 24", id: "4kbsWOnn95M" },
  { label: "Day 25", id: "31jtvqx2y7E" },
  { label: "Day 26", id: "s6zZesIBXZ8" },
  { label: "Day 27", id: "PqWH0FvtUBw" },
  { label: "Day 29", id: "j3G8znIoXGE" },
  { label: "Day 30", id: "whimb5jY7uM" },
];

/** Titles from the checked-in snapshot — the shelf's own fallback
 * source (ShortsGrid reads the same file), so the row renders true
 * titles even before the feed answers. */
const SNAPSHOT_TITLES: Record<string, string> = Object.fromEntries(
  (snapshot as { items: { id: string; title: string }[] }).items.map(
    (s) => [s.id, s.title],
  ),
);

/**
 * One watch-row tile. The Shorts shelf's own tile (LatestShorts)
 * is not exported, and it carries no day label — exporting it
 * would mean editing the shelf, which stands untouched — so this
 * tile mirrors its structure exactly: the same thumbnail, the
 * same gold play bubble, and the same tap (VideoChoice: the film
 * plays here in the app, "Open in YouTube" resting beside it —
 * never a silent transport), with the day label riding above the
 * title.
 */
function JourneyWatchTile({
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
        className="group block w-40 shrink-0 cursor-pointer text-left"
      >
        <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-gold-500/15 bg-vineyard-900">
          <YouTubeThumb id={id} />
          <div className="absolute inset-0 bg-gradient-to-t from-vineyard-950/80 via-transparent to-transparent" />
          <span
            aria-hidden="true"
            className="watch-bubble-glow absolute top-2 right-2 grid h-9 w-9 place-items-center rounded-full border border-gold-400/70 bg-vineyard-900 shadow-lg transition-transform duration-300 group-hover:scale-110"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px] ml-0.5"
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
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-gold-300">
          {label}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-sage-300 group-hover:text-gold-300">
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

const nyDayParts = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

/** The Global Bible Month day (1–30) in America/New_York —
 * null until the component has mounted and honestly knows the
 * date, and null before the month began. During November 1–30,
 * 2026 it was the visitor's own day; once the month has run, it
 * answers 30 — the journey's final day (Jason's restoration and
 * wording rulings, Dec 3, 2026 — the section shows year-round as
 * the completed month rather than taking itself down, and its
 * copy speaks of last month, not today). */
function useBibleMonthToday(): number | null {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => {
    const parts = nyDayParts.formatToParts(new Date());
    const value = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((part) => part.type === type)?.value);
    const year = value("year");
    const month = value("month");
    const day = value("day");
    const stamp = year * 10000 + month * 100 + day;
    setToday(stamp < 20261101 ? null : stamp > 20261130 ? 30 : day);
  }, []);
  return today;
}

/** The slim banner — deep vine green, a gold rule under it, cream
 * words, typography only (no emblem, so nothing can distort it).
 * The whole banner is a door to the journey's final chapter. */
export function BibleMonthBanner() {
  const today = useBibleMonthToday();
  if (today === null) return null;
  const door = DAYS[today - 1];
  return (
    <Link
      href={door.href}
      aria-label={`Global Bible Month — last month, November 2026, the world opened the Word one chapter a day; open the final day's chapter, ${door.book} ${door.chapter}`}
      className="block border-b-2 border-gold-400 bg-vineyard-900 px-4 py-2.5 text-center transition-colors hover:bg-vineyard-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
    >
      <span className="text-sm text-cream-100">
        <span className="font-semibold uppercase tracking-[0.18em] text-gold-300">
          Global Bible Month
        </span>
        <span aria-hidden="true" className="mx-2 text-gold-400">·</span>
        Last month · November 2026
        <span aria-hidden="true" className="mx-2 text-gold-400">·</span>
        <span className="font-semibold text-cream-50">
          The world opened the Word — one chapter a day
        </span>
        <span className="ml-2 font-semibold text-gold-300">
          Read &amp; listen →
        </span>
      </span>
    </Link>
  );
}

/** The section — the whole month as thirty open doors. The
 * final day wears gold; every day of the journey reads as an
 * open door. Every door opens its chapter regardless — the
 * chapters are all here now. */
export function BibleMonthSection() {
  const today = useBibleMonthToday();
  // Watch-row titles: the snapshot's titles stand first (the
  // shelf's own fallback source), then the shelf's live source —
  // /api/shorts — speaks over them wherever it names a title.
  const [watchTitles, setWatchTitles] =
    useState<Record<string, string>>(SNAPSHOT_TITLES);
  useEffect(() => {
    fetch("/api/shorts")
      .then((r) => r.json())
      .then((d) => {
        const items = (d.items ?? []) as { id: string; title: string }[];
        if (items.length === 0) return;
        setWatchTitles((prev) => {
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
  if (today === null) return null;
  // The journey, in JOURNEY_WATCH order (which is the
  // shelf's order for these videos — the canon list leads with
  // them). An entry with no resolved title doesn't render.
  const watchItems = JOURNEY_WATCH.flatMap((entry) => {
    const title = watchTitles[entry.id];
    return title ? [{ ...entry, title }] : [];
  });
  return (
    <section
      aria-label="Global Bible Month — last month's journey, one chapter a day through November"
      className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 sm:pt-12"
    >
      <p className="text-center text-sm font-semibold uppercase tracking-[0.22em] text-gold-300">
        November 2026
      </p>
      <h2 className="mt-3 text-center font-display text-2xl text-cream-50 sm:text-3xl">
        Global Bible Month
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-center text-sage-200">
        Last month, all over the world, believers opened God&rsquo;s
        Word every day — one chapter a day. Come read and listen along.
      </p>
      <p className="mt-3 text-center text-sm text-sage-300">
        Days 1–16 walked through Mark · Days 17–30 through Acts 1–14 ·
        Acts 15–28 in December
      </p>
      <div className="mt-6 grid grid-cols-5 gap-2 sm:grid-cols-6 lg:grid-cols-10">
        {DAYS.map((d) => {
          const isFinalDay = d.day === 30;
          const isFuture = d.day > today;
          return (
            <Link
              key={d.day}
              href={d.href}
              aria-label={`Day ${d.day} — ${d.book} chapter ${d.chapter}${isFinalDay ? " — the final day" : ""}`}
              className={
                isFinalDay
                  ? "rounded-lg border border-gold-300 bg-gold-500 px-1.5 py-2 text-center shadow-lg transition-colors hover:bg-gold-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
                  : `rounded-lg border border-cream-100/25 px-1.5 py-2 text-center transition-colors hover:border-gold-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 ${
                      isFuture ? "opacity-55 hover:opacity-90" : ""
                    }`
              }
            >
              <span
                className={`block text-[11px] font-semibold uppercase tracking-wider ${
                  isFinalDay ? "text-vineyard-900" : "text-gold-300"
                }`}
              >
                {isFinalDay ? "Final day" : `Day ${d.day}`}
              </span>
              <span
                className={`mt-0.5 block text-[13px] font-medium leading-tight ${
                  isFinalDay ? "text-vineyard-950" : "text-cream-100"
                }`}
              >
                {d.book === "Mark" ? `Mark ${d.chapter}` : `Acts ${d.chapter}`}
              </span>
              {isFinalDay && (
                <span className="block text-[11px] font-semibold text-vineyard-900">
                  Day {d.day}
                </span>
              )}
            </Link>
          );
        })}
      </div>
      {watchItems.length > 0 && (
        <>
          <h3 className="mt-8 text-center text-sm font-semibold uppercase tracking-[0.22em] text-gold-300">
            Watch the journey
          </h3>
          <div className="-mx-4 mt-5 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
            <div className="flex gap-4" style={{ width: "max-content" }}>
              {watchItems.map((v) => (
                <JourneyWatchTile
                  key={v.id}
                  label={v.label}
                  id={v.id}
                  title={v.title}
                />
              ))}
            </div>
          </div>
        </>
      )}
      <p className="mt-6 text-center text-xs leading-relaxed text-sage-300">
        Global Bible Month was launched by YouVersion, Glorify, and
        Hallow. We joined believers all over the world — one chapter
        a day.
      </p>
    </section>
  );
}
