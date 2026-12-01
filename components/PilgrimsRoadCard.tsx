import Link from "next/link";
import Image from "next/image";

/**
 * The Pilgrim's Road — the game's own card on the homepage
 * (Jason, Dec 1, 2026).
 *
 * Until today the game lived in the app as a plain footer link,
 * and Jason could not find it: "I dont see the game where is it
 * located?" His ruling: "make the game a great little card and
 * have its own spot down there if not a better spot." So the card
 * rests low on the page — below the books and the testimony,
 * directly above Walk the Farm — a real door, not a banner ad.
 * The footer text link stays as it was; this is its companion,
 * not its replacement.
 *
 * The art is the game's OWN title art (public/pilgrims-road/
 * assets/title-art.jpg — the same painting the game's title
 * screen wears): the winding road through the golden hills to
 * the village under the star. No new art was made for this card.
 *
 * The whole card is the door, on the TestimonyBand pattern: a
 * link and nothing more. No counting, no tracking, no client
 * JavaScript.
 */
export default function PilgrimsRoadCard() {
  return (
    <section
      aria-labelledby="pilgrims-road-card-heading"
      className="mx-auto max-w-6xl px-4 pb-4 pt-2 sm:px-6"
    >
      <Link
        href="/pilgrims-road"
        className="group block overflow-hidden rounded-2xl border border-gold-500/15 bg-vineyard-900 transition-all hover:border-gold-500/40 hover:shadow-[0_16px_40px_rgba(0,0,0,0.45)] motion-reduce:transition-none"
      >
        <div className="sm:flex">
          <div className="relative aspect-[16/9] overflow-hidden sm:aspect-auto sm:min-h-[240px] sm:w-2/5">
            <Image
              src="/pilgrims-road/assets/title-art.jpg"
              alt="The Pilgrim's Road — a winding road through golden hills to a village with lit windows, under a bright star"
              fill
              sizes="(max-width: 640px) 100vw, 40vw"
              className="object-cover object-[center_42%] transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-vineyard-950/60 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-transparent sm:to-vineyard-900/40" />
          </div>
          <div className="px-6 py-8 sm:flex sm:flex-1 sm:flex-col sm:justify-center sm:px-10 sm:py-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
              Walk the Land of the Bible
            </p>
            <h2
              id="pilgrims-road-card-heading"
              className="mt-2 font-display text-2xl text-cream-50 group-hover:text-gold-300 sm:text-3xl"
            >
              The Pilgrim&rsquo;s Road
            </h2>
            <p className="mt-3 max-w-xl text-base text-sage-200">
              Walk the land of the Bible in story order, town by town
              and chapter by chapter. A quest is completed only one
              way — by opening the real chapter in the Word and
              reading it, or hearing it read.
            </p>
            <p className="mt-4 w-fit rounded-full border border-gold-500/40 px-4 py-1 text-sm text-gold-300">
              A work in progress — two roads stand open, and more of
              the road is being built.
            </p>
            <p className="mt-5">
              <span className="inline-block rounded-lg bg-gold-500 px-5 py-2.5 text-sm font-semibold text-vineyard-950 transition-colors group-hover:bg-gold-400">
                Walk the road
              </span>
            </p>
          </div>
        </div>
      </Link>
    </section>
  );
}
