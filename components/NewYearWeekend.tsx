"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/* New Year decoration, this weekend only (Jason, Jan 1, 2027):
   "This is the day the Lord has made" — the word his Facebook
   family is watching — stands on Jesus TV and as a card in the
   app through Sunday, January 3, 2027, then ages off by itself.
   Date is Jason's home timezone (Eastern), checked on the
   visitor's device so it leaves on time with no rebuild. */
const FIRST_DAY = "2027-01-01";
const LAST_DAY = "2027-01-03";

function todayKeyEastern(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export default function NewYearWeekend({
  place,
  watchCards,
}: {
  place: "tv" | "app";
  /** Films to press play on, inside the card (Jason, Jan 1,
   *  2027): on Jesus TV the top fold is watch only — the New
   *  Year card carries watch cards, never read buttons. */
  watchCards?: ReactNode;
}) {
  const today = todayKeyEastern();
  if (today < FIRST_DAY || today > LAST_DAY) return null;

  const doorClass =
    "flex min-h-12 items-center justify-center rounded-full border border-gold-500/45 bg-black/45 px-5 py-2.5 text-center text-base font-semibold text-gold-200 transition-colors motion-reduce:transition-none hover:bg-gold-500/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300";

  return (
    <section
      aria-label="Happy New Year — Psalm 118:24"
      data-new-year-weekend="through-2027-01-03"
      className={`relative overflow-hidden rounded-3xl border border-gold-500/35 bg-gradient-to-br from-[#2a1e05]/95 via-black/70 to-[#04101f]/95 px-6 py-7 text-center shadow-[0_10px_36px_rgba(0,0,0,0.35)] sm:px-10 ${
        place === "tv" ? "pointer-events-auto mb-6" : "mx-4 mt-4 sm:mx-auto sm:max-w-3xl"
      }`}
    >
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-300">
        Happy New Year, family
      </p>
      <p className="mx-auto mt-3 max-w-3xl font-scripture text-2xl italic leading-relaxed text-cream-50 sm:text-3xl sm:leading-snug">
        &ldquo;This is the day that Yahweh has made. We will rejoice and be glad in it!&rdquo;
      </p>
      <p className="mt-3 font-scripture text-lg font-bold text-gold-300">Psalm 118:24</p>
      {place === "tv" ? (
        <div data-new-year-watch="true">{watchCards}</div>
      ) : (
        <nav
          aria-label="New Year doors"
          className="mx-auto mt-5 flex max-w-2xl flex-wrap justify-center gap-3"
        >
          <Link
            href="/book/psalms/117"
            className={`${doorClass} border-gold-400 bg-gold-500 font-bold text-vineyard-950 hover:bg-gold-400`}
          >
            Read Psalm 118
          </Link>
          <Link href="/tv" className={doorClass}>
            Watch on Jesus TV
          </Link>
        </nav>
      )}
    </section>
  );
}
