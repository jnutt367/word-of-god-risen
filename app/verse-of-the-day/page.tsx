import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import CarvedDivider from "@/components/CarvedDivider";
import VerseAmenButton from "@/components/VerseAmenButton";
import VerseDayShareDoors from "@/components/VerseDayShareDoors";
import {
  dailyVerse,
  parseDateKey,
  plainDate,
  shiftDateKey,
  todayKeyEastern,
} from "@/lib/daily-verses";

/**
 * Verse of the Day — its own front door (phase one, Dec 28, 2026).
 *
 * Jason crowned the mock and ruled we learn from YouVersion's daily
 * structure without copying their text or art. Ours differs where it
 * matters: free with no account, no ads, no sign-up wall, and the
 * verse always opens into its whole chapter — heard in Grandpa
 * Teddy's voice or read — because we do not add or subtract from
 * the Word. The verse comes from the existing curated rotation
 * (lib/daily-verses), exact World English Bible wording as the
 * reader prints it, chosen by calendar date so every visitor sees
 * the same verse on the same day. ?date=YYYY-MM-DD walks the days
 * (yesterday / tomorrow doors); an invalid date falls back to today.
 *
 * Phase two, not built here: a daily reflection and prayer in
 * Jason's voice or crowned by him, growing the 44-verse rotation
 * toward a full year, and a TV hub shelf card for today's verse.
 *
 * Marker: verse-of-the-day-phase-one-2026-12-28
 */
export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ date?: string }>;
}

function resolveDay(dateParam: string | undefined) {
  const today = todayKeyEastern();
  const parsed = parseDateKey(dateParam);
  const key = parsed && dateParam ? dateParam : today;
  const date = parseDateKey(key) ?? new Date();
  const { verse, background } = dailyVerse(date);
  return { key, today, verse, background, isToday: key === today };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { date } = await searchParams;
  const { key, verse, background } = resolveDay(date);
  const title = `Verse of the Day — ${verse.ref}`;
  const description = `${verse.text} — ${verse.ref} (World English Bible). Hear the whole chapter read aloud by Grandpa Teddy, free, with no account. It's not because of what we did — it's because of what He does.`;
  return {
    title,
    description,
    alternates: { canonical: "/verse-of-the-day" },
    openGraph: {
      title: `${title} · Word of God Risen`,
      description,
      url: `/verse-of-the-day${key === todayKeyEastern() ? "" : `?date=${key}`}`,
      images: [{ url: background, alt: `Verse of the Day scene art for ${verse.ref}` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [background] },
  };
}

const doorClass =
  "flex min-h-14 items-center justify-center rounded-2xl border border-gold-500/45 bg-vineyard-950/55 px-4 py-3 text-center text-sm font-semibold text-gold-200 backdrop-blur-sm transition-colors hover:bg-gold-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300";

export default async function VerseOfTheDayPage({ searchParams }: Props) {
  const { date } = await searchParams;
  const { key, today, verse, background, isToday } = resolveDay(date);
  const yesterday = shiftDateKey(key, -1);
  const tomorrow = shiftDateKey(key, 1);

  // The card adds its own quote marks only when the verse does not
  // bring its own, exactly as the home card and share card do.
  const trimmed = verse.text.trim();
  const opensQuoted = /^["\u201C\u2018]/.test(trimmed);
  const closesQuoted = /["\u201D\u2019]$/.test(trimmed);
  const displayText = `${opensQuoted ? "" : "\u201C"}${trimmed}${closesQuoted ? "" : "\u201D"}`;

  return (
    <div
      className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12"
      data-verse-of-the-day="verse-of-the-day-phase-one-2026-12-28"
    >
      {/* Hero: the day's scene art under the share card's veil */}
      <section
        aria-label={`Verse of the day for ${plainDate(key)}`}
        className="relative overflow-hidden rounded-3xl border border-gold-500/25 shadow-[0_10px_36px_rgba(0,0,0,0.35)]"
      >
        <Image
          src={background}
          alt="TruVINE Verse of the Day scene art, a quiet landscape under God's sky"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 768px"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(8,18,12,0.55), rgba(8,18,12,0.35) 50%, rgba(8,18,12,0.68))",
          }}
        />
        <div className="relative px-6 py-10 text-center sm:px-10 sm:py-14">
          <Image
            src="/images/truvine-emblem.png"
            alt="TruVINE emblem"
            width={249}
            height={192}
            className="mx-auto h-16 w-auto sm:h-20"
          />
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
            Verse of the Day
          </p>
          <p className="mt-2 text-sm font-medium text-cream-100/85">
            <time dateTime={key}>{plainDate(key)}</time>
            {isToday ? "" : " · from the daily walk"}
          </p>
          <blockquote className="mx-auto mt-6 max-w-2xl font-scripture text-2xl italic leading-relaxed text-cream-50 sm:text-[2rem] sm:leading-snug">
            {displayText}
          </blockquote>
          <p className="mt-5 font-scripture text-lg font-bold text-gold-300">
            {verse.ref}
          </p>
          <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-cream-100/70">
            World English Bible, exactly as our reader prints it
          </p>

          {/* The four doors */}
          <nav
            aria-label="Today's verse doors"
            className="mx-auto mt-8 grid max-w-xl grid-cols-1 gap-3 min-[430px]:grid-cols-2"
          >
            <Link
              href={`${verse.href}?autoplay=1`}
              className={doorClass}
              aria-label={`Hear ${verse.book} chapter ${verse.chapter} read aloud by Grandpa Teddy`}
            >
              Hear the whole chapter
            </Link>
            <Link
              href={verse.href}
              className={doorClass}
              aria-label={`Read ${verse.book} chapter ${verse.chapter}`}
            >
              Read {verse.book} {verse.chapter}
            </Link>
            <VerseDayShareDoors
              verseText={verse.text}
              reference={verse.ref}
              background={background}
            />
          </nav>
        </div>
      </section>

      {/* Walk the days */}
      <nav
        aria-label="Walk the days"
        className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm"
      >
        <Link
          href={`/verse-of-the-day?date=${yesterday}`}
          className="rounded-full border border-gold-500/35 px-4 py-2 font-medium text-sage-200 transition-colors hover:bg-gold-500/15 hover:text-gold-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
        >
          ← Yesterday · {plainDate(yesterday)}
        </Link>
        {!isToday && (
          <Link
            href="/verse-of-the-day"
            className="rounded-full border border-gold-500/50 bg-gold-500/15 px-4 py-2 font-semibold text-gold-200 transition-colors hover:bg-gold-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
          >
            Back to today · {plainDate(today)}
          </Link>
        )}
        <Link
          href={`/verse-of-the-day?date=${tomorrow}`}
          className="rounded-full border border-gold-500/35 px-4 py-2 font-medium text-sage-200 transition-colors hover:bg-gold-500/15 hover:text-gold-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
        >
          Tomorrow · {plainDate(tomorrow)} →
        </Link>
      </nav>

      <p className="mx-auto mt-8 max-w-xl text-center font-scripture text-lg italic leading-relaxed text-cream-100/90">
        Leave an Amen below to let us know you&rsquo;re here, family.
      </p>
      <VerseAmenButton dateKey={key} reference={verse.ref} showTodayCount={isToday} />
      <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-sage-300">
        One verse, every day, always opening into its whole chapter — free,
        with no account and nothing to buy. The gift is free.
      </p>

      <CarvedDivider className="my-10" />

      {/* Family doors */}
      <nav aria-label="TruVINE family doors" className="grid gap-3 sm:grid-cols-2">
        <a
          href="https://truvinetv.vercel.app"
          className="rounded-2xl border border-gold-500/25 bg-vineyard-900/80 px-5 py-4 text-center transition-colors hover:bg-gold-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
        >
          <span className="block font-display text-lg text-gold-300">TruVINE TV</span>
          <span className="mt-1 block text-sm text-cream-100/85">
            Watch the films with your family at truvinetv.vercel.app
          </span>
        </a>
        <Link
          href="/every-light"
          className="rounded-2xl border border-gold-500/25 bg-vineyard-900/80 px-5 py-4 text-center transition-colors hover:bg-gold-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
        >
          <span className="block font-display text-lg text-gold-300">Every Light</span>
          <span className="mt-1 block text-sm text-cream-100/85">
            Every place the Word has been opened, prayed for by name
          </span>
        </Link>
      </nav>

      <p className="mt-10 text-center font-scripture text-lg italic text-gold-300">
        It&rsquo;s not because of what we did — it&rsquo;s because of what He
        does.
      </p>
      <p className="mt-4 text-center">
        <Link
          href="/"
          className="text-sm text-sage-300 transition-colors hover:text-gold-300"
        >
          ← Back to the reader
        </Link>
      </p>
    </div>
  );
}
