"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import YouTubeThumb from "./YouTubeThumb";
import { useVideoChoice, VideoChoiceModal } from "./VideoChoice";
import snapshot from "@/data/shorts-snapshot.json";

/**
 * The Christmas Shorts shelf — a thumbnail grid for the season's
 * films, modeled on Global Bible Month's "Watch the journey" row
 * (Jason, Dec 15, 2026: "a little display just like we did with
 * Global Bible Month… eventually it will have a little grid like
 * its Global Bible Month counterpart").
 *
 * One tile per Christmas Short, in the section's door order. A
 * published film's tile carries its real thumbnail — the treated
 * one YouTube itself serves — and its tap is the app's one video
 * door (VideoChoice: the film plays here, "Open in YouTube"
 * resting beside it), exactly as the Bible Month tiles behave.
 * A film still to come keeps its place as the door it already is
 * in ChristmasSection: the same title, the same reference, and
 * the same chapter address — so the grid stands whole today and
 * fills with thumbnails as each film publishes. A future film
 * joins by adding its video id to ONE entry below the night it
 * publishes — never before, because a thumbnail for an
 * unpublished film would be a lie (the same law the Bible Month
 * watch row keeps).
 *
 * Titles are NOT written in this file: a film tile's title is
 * read from the same sources the Shorts shelf itself uses — the
 * /api/shorts feed, whose fallback is the checked-in shorts
 * snapshot — so the grid can never drift from the shelf's real
 * titles.
 */

interface ChristmasFilm {
  /** The door's own title, as ChristmasSection names it. */
  doorTitle: string;
  reference: string;
  /** The chapter door — the reader's zero-based chapter pattern. */
  href: string;
  /** The published film's YouTube id; absent until it publishes. */
  videoId?: string;
  /** Local treated thumbnail art (public/), preferred over
   * YouTube's landscape hqdefault crop in this vertical tile. */
  thumb?: string;
  thumbAlt?: string;
}

const CHRISTMAS_FILMS: ChristmasFilm[] = [
  {
    doorTitle: "A Blessing for Singapore 🇸🇬",
    reference: "Numbers 6:24–26",
    href: "/book/numbers/5",
    videoId: "rCadDxbIVAE",
    thumb: "/images/christmas/singapore-blessing-thumb.jpg",
    thumbAlt:
      "A Blessing for Singapore film art — Marina Bay and the Supertrees lit for Christmas at sunset, Numbers 6:24–26",
  },
  {
    doorTitle: "The Promise",
    reference: "Isaiah 9",
    href: "/book/isaiah/8",
    videoId: "WCWv1YzgdLA",
  },
  {
    doorTitle: "The Angel's News",
    reference: "Luke 1",
    href: "/book/luke/0",
    videoId: "utdU-RAgEik",
    thumb: "/images/christmas/luke1-angels-news-thumb.jpg",
    thumbAlt:
      "The Angel's News film art — Gabriel brings God's good news to Mary in Nazareth, Luke 1:5–38",
  },
  {
    doorTitle: "The Birth of Our Lord Jesus",
    reference: "Luke 2",
    href: "/book/luke/1",
    videoId: "pSuDvdbAeMc",
    thumb: "/images/christmas/luke2-birth-of-jesus-thumb.jpg",
    thumbAlt:
      "The Birth of Jesus film art — the angel's good news of great joy over the shepherds' field, Luke 2:1–20",
  },
  {
    doorTitle: "Simeon and Anna",
    reference: "Luke 2",
    href: "/book/luke/1",
    videoId: "jiwu2uPb6BI",
    thumb: "/images/christmas/luke2-simeon-and-anna-thumb.jpg",
    thumbAlt:
      "Simeon and Anna film art — Simeon in the temple, his eyes have seen God's salvation, Luke 2:21–40",
  },
  {
    doorTitle: "The Wise Men",
    reference: "Matthew 2",
    href: "/book/matthew/1",
    videoId: "kHsZ-nhthV8",
    thumb: "/images/christmas/matthew2-wise-men-thumb.jpg",
    thumbAlt:
      "The Wise Men film art — wise men from the east follow his star to worship the young child, Matthew 2:1–12",
  },
  {
    doorTitle: "A Living Sacrifice",
    reference: "Romans 12:1",
    href: "/book/romans/11",
    videoId: "yK-4gZZj1Sw",
    thumb: "/images/christmas/surrender-living-sacrifice-thumb.jpg",
    thumbAlt:
      "A Living Sacrifice film art — families offering their lives to God at sunrise, Romans 12:1",
  },
  {
    doorTitle: "The Word Became Flesh",
    reference: "John 1",
    href: "/book/john/0",
    videoId: "kzeQLqN9kIQ",
    thumb: "/images/christmas/john1-word-became-flesh-thumb.jpg",
    thumbAlt:
      "The Word Became Flesh film art — Mary and Joseph worship the newborn Jesus in the limestone manger, John 1:1–14",
  },
];

/**
 * Christmas from last year (Jason, Dec 24, 2026: "in the app",
 * everywhere we can — re-release last year's Christmas Shorts so
 * everyone can enjoy them for Christmas). Jason's Dec 24 trim:
 * only the animated scripture-type films, not him talking — four
 * remain. These predate
 * the canon cast, so they deliberately do NOT join
 * lib/canon-shorts.ts or the shorts snapshot — the canon shelves
 * stay canon-only (Oct 28 law); this row is their one app home,
 * under the Christmas section, by Jason's explicit word. Titles
 * are the films' real YouTube titles, verified via oEmbed
 * Dec 24, 2026; thumbnails are YouTube's own (YouTubeThumb).
 */
const LAST_YEAR_CHRISTMAS: { videoId: string; title: string }[] = [
  { videoId: "hfdJvDIlhBE", title: "Away in a manger." },
  { videoId: "8QNQgXA0zTk", title: "Joy to the World. Merry Christmas 🎁" },
  { videoId: "t8TVZ3cffzw", title: "Merry Christmas Enjoy! ⛄" },
  { videoId: "MUSU8xw96s8", title: "God rest ye Merry Gentlemen. #christmas" },
  { videoId: "DfC5iLVCrWg", title: "The gift of Jesus 🎁" },
  { videoId: "SW-dGWi9cYI", title: "Mary did you know?" },
  { videoId: "zxkS40Iv-P0", title: "Jesus birth." },
];

/** Titles from the checked-in snapshot — the shelf's own fallback
 * source (ShortsGrid reads the same file), so a film tile renders
 * its true title even before the feed answers. */
const SNAPSHOT_TITLES: Record<string, string> = Object.fromEntries(
  (snapshot as { items: { id: string; title: string }[] }).items.map(
    (s) => [s.id, s.title],
  ),
);

/**
 * One published film's tile. It mirrors the Bible Month journey
 * tile's structure exactly: the same thumbnail, the same gold
 * play bubble, and the same tap (VideoChoice), with the door's
 * name riding above the film's title.
 */
function ChristmasFilmTile({
  film,
  title,
}: {
  film: ChristmasFilm;
  title: string;
}) {
  const choice = useVideoChoice();
  const id = film.videoId as string;

  return (
    <>
      <button
        type="button"
        onClick={choice.openChoice}
        aria-haspopup="dialog"
        aria-label={`Watch here in the app — ${film.doorTitle}: ${title}`}
        className="group block w-full cursor-pointer text-left"
      >
        <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-gold-500/15 bg-vineyard-900">
          {film.thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={film.thumb}
              alt={film.thumbAlt ?? ""}
              loading="lazy"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <YouTubeThumb id={id} />
          )}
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
          {film.doorTitle}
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

/**
 * One door whose film is still to come. Its tile holds the film's
 * place in the grid in the section's own card style — deep green,
 * a thin gold border, the emblem small at the top — and opens the
 * chapter the film will tell, the same door ChristmasSection has
 * always carried for it. When the film publishes, this tile is
 * replaced by its thumbnail (add the video id above).
 */
function ChristmasDoorTile({ film }: { film: ChristmasFilm }) {
  return (
    <Link
      href={film.href}
      aria-label={`${film.doorTitle} — read ${film.reference}`}
      className="group flex aspect-[9/16] w-full flex-col rounded-xl border border-gold-400/60 bg-vineyard-900 p-4 transition-colors hover:border-gold-300 hover:bg-vineyard-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
    >
      {/* The real emblem, whole and at its true proportions
          (249 × 192), the way the section's doors carry it —
          never stretched, never cropped. */}
      <Image
        src="/images/truvine-emblem.png"
        alt=""
        width={249}
        height={192}
        className="h-10 w-auto shrink-0"
      />
      <span className="mt-4 block font-display text-lg leading-snug text-cream-50">
        {film.doorTitle}
      </span>
      <span className="mt-1 block text-sm text-sage-300">
        {film.reference}
      </span>
      <span className="mt-auto block text-xs font-semibold uppercase tracking-wider text-gold-300">
        Open the chapter →
      </span>
    </Link>
  );
}

export default function ChristmasShortsGrid() {
  // Film titles: the snapshot's titles stand first (the shelf's
  // own fallback source), then the shelf's live source —
  // /api/shorts — speaks over them wherever it names a title.
  const [filmTitles, setFilmTitles] =
    useState<Record<string, string>>(SNAPSHOT_TITLES);
  useEffect(() => {
    fetch("/api/shorts")
      .then((r) => r.json())
      .then((d) => {
        const items = (d.items ?? []) as { id: string; title: string }[];
        if (items.length === 0) return;
        setFilmTitles((prev) => {
          const next = { ...prev };
          for (const item of items) {
            if (item.id && item.title) next[item.id] = item.title;
          }
          return next;
        });
      })
      .catch(() => {
        /* the snapshot titles already stand — the grid keeps them */
      });
  }, []);

  return (
    <>
      <h3 className="mt-10 text-center text-sm font-semibold uppercase tracking-[0.22em] text-gold-300">
        Watch the films
      </h3>
      <p className="mx-auto mt-3 max-w-xl text-center text-sm text-sage-300">
        The season&rsquo;s Shorts on one shelf. A film takes its
        tile the day it publishes; until then, its tile opens the
        chapter it tells.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {CHRISTMAS_FILMS.map((film) => {
          const title = film.videoId ? filmTitles[film.videoId] : undefined;
          // A published film whose title resolves renders its
          // thumbnail tile; anything else renders its door tile —
          // the grid never shows a broken or invented tile.
          return film.videoId && title ? (
            <ChristmasFilmTile key={film.videoId ?? film.href} film={film} title={title} />
          ) : (
            <ChristmasDoorTile key={film.videoId ?? film.href} film={film} />
          );
        })}
      </div>

      <h3 className="mt-12 text-center text-sm font-semibold uppercase tracking-[0.22em] text-gold-300">
        Christmas from last year
      </h3>
      <p className="mx-auto mt-3 max-w-xl text-center text-sm text-sage-300">
        Last Christmas&rsquo;s films, gathered here to watch again
        in the app — Joy to the World, Away in a Manger, Mary&rsquo;s
        Song, and the whole story told again.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {LAST_YEAR_CHRISTMAS.map((film) => (
          <ChristmasFilmTile
            key={film.videoId}
            film={{
              doorTitle: "Christmas 2025",
              reference: "",
              href: "",
              videoId: film.videoId,
            }}
            title={film.title}
          />
        ))}
      </div>
    </>
  );
}
