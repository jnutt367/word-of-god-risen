import Link from "next/link";

/**
 * The Christmas banner — the season's slim strip above everything
 * on the homepage (Jason, Dec 9, 2026: "All three — section ready
 * too," approving the drawn concepts at
 * ~/workspace/app-xmas-concepts/, concept A).
 *
 * Deep vine green, one gold serif line — "For unto us a child is
 * born" — a letterspaced sage subline naming its chapter, a few
 * small gold star dots (CSS only), and a thin gold rule under it,
 * in the proportions of the approved concept. The whole strip is
 * a door to Isaiah 9, the chapter the line is taken from, at the
 * reader's own address: /book/isaiah/8 is Isaiah chapter 9 (the
 * reader's zero-based chapter pattern, the same one the hero's
 * doors and the Bible Month doors use).
 *
 * Typography only, like the Bible Month banner before it — no
 * emblem, so nothing can distort it. It stands for the Christmas
 * season in the place the Global Bible Month banner stood; the
 * month's banner rests, unedited, in components/BibleMonth.tsx
 * and returns by render (see app/page.tsx).
 *
 * Headroom for the House Sound pill (Jason's catch, Dec 10,
 * 2026): the sound/pulse controls float fixed at the screen's
 * top right (top 72px, ~46px tall, ~198px wide) — under the
 * sticky header, over whatever a page puts first. On pages
 * without this strip that band is harmless, but here it landed
 * across the headline's right half at phone widths and covered
 * "…child is born." So below md the strip carries extra top
 * padding (pt-16): the words rest below the pill's floor
 * (~118px), and the pill floats over plain green at the strip's
 * top right. At md and up the centered line already clears the
 * pill sideways (at 768px: line ends ~527px, pill begins
 * ~554px), so the strip keeps its slim py-3 there and the
 * desktop face is unchanged. The pill itself — a crowned
 * system — is not touched; this strip simply makes room for it,
 * and only while this banner is the thing standing first.
 */
export default function ChristmasBanner() {
  return (
    <Link
      href="/book/isaiah/8"
      aria-label="For unto us a child is born — Isaiah 9:6. Open Isaiah chapter 9"
      className="relative block overflow-hidden border-b-2 border-gold-400 bg-[#183020] px-4 pb-3 pt-16 text-center transition-colors hover:bg-[#1e3a28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 md:py-3"
    >
      {/* Star dots — a sparse handful of small gold points resting
          in the green, per the approved concept. Pure decoration;
          the words carry the strip. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute left-[6%] top-[22%] h-[5px] w-[5px] rounded-full bg-gold-400/80" />
        <span className="absolute left-[16%] top-[58%] h-[4px] w-[4px] rounded-full bg-gold-300/70" />
        <span className="absolute left-[27%] top-[30%] h-[3px] w-[3px] rounded-full bg-gold-400/60" />
        <span className="absolute right-[24%] top-[24%] h-[4px] w-[4px] rounded-full bg-gold-300/70" />
        <span className="absolute right-[13%] top-[55%] h-[5px] w-[5px] rounded-full bg-gold-400/80" />
        <span className="absolute right-[5%] top-[30%] h-[3px] w-[3px] rounded-full bg-gold-300/60" />
      </span>
      <span className="relative block font-display text-xl leading-snug text-gold-300 sm:text-2xl">
        For unto us a child is born
      </span>
      <span className="relative mt-0.5 block text-[11px] font-semibold uppercase tracking-[0.34em] text-sage-300">
        Isaiah 9:6
      </span>
    </Link>
  );
}
