import Image from "next/image";
import Link from "next/link";
import ChristmasShortsGrid from "./ChristmasShortsGrid";

/**
 * Christmas at the Farm — the Christmas section, standing for the
 * season in the seat Global Bible Month held (Jason, Dec 9, 2026:
 * "All three — section ready too," approving the drawn concepts
 * at ~/workspace/app-xmas-concepts/, concept C).
 *
 * The header wears the concept's treatment: gold serif words,
 * "CHRISTMAS AT THE FARM," a sage subline under them, and a few
 * small gold star points resting in the green. The films are
 * the feature (Jason, Dec 24, 2026, from his screenshot: the
 * chapter-read links were taking up a lot of space above them):
 * the Shorts shelf stands first, last year's shelf under it,
 * and the chapter doors close the section as compact chips —
 * each still opening the story where the app keeps it, the
 * chapters themselves, read and heard free.
 *
 * Every door's address is the reader's own zero-based chapter
 * pattern (the same one the hero's doors and the Bible Month
 * doors use): /book/isaiah/8 is Isaiah chapter 9, /book/luke/0
 * is Luke chapter 1, and so on — the chapter named on the card
 * is the chapter that opens.
 *
 * First under the header stands the season's Shorts shelf —
 * the thumbnail grid in components/ChristmasShortsGrid.tsx,
 * modeled on Global Bible Month's grid (Jason, Dec 15, 2026):
 * one tile per Christmas Short, a published film's treated
 * thumbnail on its tile, and a door tile holding the place of
 * each film still to come.
 *
 * The month rests, it is not removed: components/BibleMonth.tsx,
 * its data and its wiring stand untouched, and the section
 * returns by render when the season turns (see app/page.tsx).
 */

interface ChristmasDoor {
  title: string;
  reference: string;
  href: string;
}

const DOORS: ChristmasDoor[] = [
  { title: "The Promise", reference: "Isaiah 9", href: "/book/isaiah/8" },
  { title: "The Angel's News", reference: "Luke 1", href: "/book/luke/0" },
  {
    title: "The Birth of Our Lord Jesus",
    reference: "Luke 2",
    href: "/book/luke/1",
  },
  { title: "The Wise Men", reference: "Matthew 2", href: "/book/matthew/1" },
  {
    title: "The Word Became Flesh",
    reference: "John 1",
    href: "/book/john/0",
  },
];

export default function ChristmasSection() {
  return (
    <section
      aria-label="Christmas at the Farm — the story of His coming, chapter by chapter"
      className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 sm:pt-12"
    >
      {/* Star points resting around the header, per the approved
          concept. Pure decoration; the words carry the section. */}
      <div aria-hidden="true" className="relative mx-auto h-0 max-w-xl">
        <span className="absolute -top-1 left-[4%] h-[5px] w-[5px] rounded-full bg-gold-400/80" />
        <span className="absolute top-8 left-[10%] h-[4px] w-[4px] rounded-full bg-gold-300/60" />
        <span className="absolute -top-2 right-[7%] h-[4px] w-[4px] rounded-full bg-gold-300/70" />
        <span className="absolute top-9 right-[3%] h-[5px] w-[5px] rounded-full bg-gold-400/80" />
      </div>
      <h2 className="text-center font-display text-3xl uppercase tracking-[0.08em] text-gold-300 sm:text-4xl">
        Christmas at the Farm
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-center text-sage-200">
        Shorts for the season — the story of His coming
      </p>

      {/* The films are the feature (Jason, Dec 24): the
          Christmas Shorts shelf — "Watch the films" grid, then
          "Christmas from last year" — stands first, modeled on
          Global Bible Month's grid. */}
      <ChristmasShortsGrid />

      {/* The chapter doors, compact: read the story itself.
          Same titles, references, and addresses as the old
          full-size cards, in slim chips so they close the
          section without crowding the films. */}
      <h3 className="mt-12 text-center text-sm font-semibold uppercase tracking-[0.22em] text-gold-300">
        Read the chapters
      </h3>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {DOORS.map((door) => (
          <Link
            key={door.href}
            href={door.href}
            aria-label={`${door.title} — read ${door.reference}`}
            className="flex items-center gap-2 rounded-full border border-gold-400/60 bg-vineyard-900 px-4 py-2 transition-colors hover:border-gold-300 hover:bg-vineyard-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
          >
            {/* The real emblem, whole and at its true proportions
                (249 × 192) — never stretched, never cropped. */}
            <Image
              src="/images/truvine-emblem.png"
              alt=""
              width={249}
              height={192}
              className="h-5 w-auto shrink-0"
            />
            <span className="font-display text-sm leading-snug text-cream-50">
              {door.title}
            </span>
            <span className="text-xs text-sage-300">{door.reference}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
