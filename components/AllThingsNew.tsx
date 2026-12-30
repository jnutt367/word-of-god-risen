import Image from "next/image";
import Link from "next/link";
import VideoEmbed from "@/components/VideoEmbed";

/**
 * All Things New — the New Year front shelf (Jason, Dec 28,
 * 2026: "All Things New for New Year, Christmas to its shelf").
 * Christmas films rest on their own findable shelf at
 * /christmas; the front of the app turns to Revelation 21:5.
 * Vine dressing and golden motes stay site-wide.
 */
export function AllThingsNewBanner() {
  return (
    <Link
      href="/book/revelation/20"
      aria-label="Behold, I make all things new — Revelation 21:5. Open Revelation chapter 21"
      className="relative block overflow-hidden border-b-2 border-gold-400 bg-[#183020] px-4 pb-3 pt-16 text-center transition-colors hover:bg-[#1e3a28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 md:py-3"
    >
      <span className="relative block font-display text-xl leading-snug text-gold-300 sm:text-2xl">
        Behold, I make all things new
      </span>
      <span className="relative mt-0.5 block text-[11px] font-semibold uppercase tracking-[0.34em] text-sage-300">
        Revelation 21:5
      </span>
    </Link>
  );
}

/* Living Sacrifice removed from this front shelf Dec 28, 2026
 * (Jason: outdated, off-style art, not Teddy). The film itself
 * is not deleted or unlisted; Genesis, Enoch, and Verse of the
 * Day carry All Things New. */
const CARDS = [
  {
    href: "/book/genesis/0",
    img: "/images/tv-genesis-begin-again-treated-2026-12-28.jpg",
    alt: "Canon Adam and Eve in the Garden of Eden at sunrise holding ivory-gold fruit, Genesis chapter 1",
    title: "Begin Again in Genesis",
    note: "Genesis 1 · Start the whole Bible read aloud, free",
  },
  {
    href: "/book/enoch-1/0",
    img: "/images/cover-enoch-seven-male-2026-12-28.jpg",
    alt: "Enoch with the seven angels in white with blue light, 1 Enoch chapter 1",
    title: "The Blessing of Enoch",
    note: "1 Enoch 1 · Read and hear the blessing for the new year",
  },
  {
    href: "/verse-of-the-day",
    img: "/images/cover-revelation-city.jpg",
    alt: "John kneeling with open hands before the new Jerusalem shining with God's glory, Revelation 21",
    title: "Verse of the Day",
    note: "A new verse every morning · Hear, read, and share it free",
  },
  {
    href: "/book/enoch-1/1",
    img: "/images/hero-behold-earth-fixed-2026-12-28.jpg",
    alt: "Behold the Earth film art — Enoch teaching those seated before him over sunlit green hills, 1 Enoch chapters 2 to 4",
    title: "Behold the Earth",
    note: "1 Enoch 2–4 · Wonder at God's world in the new year",
  },
];

export default function AllThingsNewSection() {
  return (
    <section
      aria-label="All Things New — a New Year shelf from Revelation 21:5"
      className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 sm:pt-12"
    >
      <h2 className="text-center font-display text-3xl uppercase tracking-[0.08em] text-gold-300 sm:text-4xl">
        All Things New
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-center text-sage-200">
        &ldquo;Behold, I make all things new.&rdquo; Revelation 21:5 —
        begin the year in the Word, every day.
      </p>

      {/* Genesis leads All Things New (Jason, Dec 30, 2026):
          the clean widescreen overview stands prominent on the
          front of the website, playable here without leaving
          the page, with the Genesis reading door beside it. */}
      <figure
        aria-labelledby="genesis-front-film-title"
        className="mt-8 overflow-hidden rounded-3xl border border-gold-500/35 bg-vineyard-900/80 p-3 shadow-[0_18px_45px_rgba(0,0,0,0.35)] sm:p-4"
      >
        <VideoEmbed
          videoId="TzSyPBMJzHw"
          title="THE Beginning — Genesis Overview: Adam, Noah, Abraham, Joseph (Widescreen)"
          posterAlt="Genesis overview film art — Adam and Eve in the garden beneath the tree, THE beginning"
        />
        <figcaption className="px-2 pb-2 pt-4 text-center sm:px-4">
          <span
            id="genesis-front-film-title"
            className="block font-display text-2xl text-cream-50 sm:text-3xl"
          >
            THE Beginning — Genesis Overview
          </span>
          <span className="mx-auto mt-2 block max-w-2xl leading-relaxed text-cream-100/85">
            Adam, Noah, Abraham, and Joseph — begin again at the
            beginning, then keep reading Genesis chapter by chapter,
            read aloud free.
          </span>
          <Link
            href="/book/genesis/0"
            aria-label="Read Genesis chapter 1 after watching THE Beginning Genesis overview film"
            className="mt-4 inline-block rounded-lg bg-gold-500 px-5 py-3 font-semibold text-vineyard-950 transition-colors hover:bg-gold-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
          >
            Read Genesis 1 →
          </Link>
        </figcaption>
      </figure>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {CARDS.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            aria-label={`${card.title} — ${card.note}`}
            className="group overflow-hidden rounded-3xl border border-gold-500/25 bg-vineyard-900/80 transition-colors hover:border-gold-500/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
          >
            <span className="relative block aspect-video overflow-hidden">
              <Image
                src={card.img}
                alt={card.alt}
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover"
              />
            </span>
            <span className="block px-5 py-4">
              <span className="block font-display text-xl text-cream-50">
                {card.title}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-cream-100/85">
                {card.note}
              </span>
            </span>
          </Link>
        ))}
      </div>
      {/* Christmas door (Jason, Dec 28, 2026): a visitor looking
          for Christmas looks on the front page first, so the
          Christmas shelf keeps an obvious door card directly
          under All Things New — manger image, named plainly,
          linking to /christmas all year. */}
      <Link
        href="/christmas"
        aria-label="Christmas at the Farm — the Christmas films rest here, all year. Open the Christmas shelf"
        className="group mt-4 grid overflow-hidden rounded-3xl border border-gold-500/25 bg-vineyard-900/80 transition-colors hover:border-gold-500/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 sm:grid-cols-2"
      >
        <span className="relative block aspect-video overflow-hidden">
          <Image
            src="/images/hero-luke-manger.jpg"
            alt="Baby Jesus in the pale limestone manger with Mary and Joseph kneeling beside him in warm light, Luke 2"
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover"
          />
        </span>
        <span className="block px-5 py-4 sm:flex sm:flex-col sm:justify-center">
          <span className="block font-display text-xl text-cream-50">
            Christmas at the Farm
          </span>
          <span className="mt-1 block text-sm leading-relaxed text-cream-100/85">
            Looking for Christmas? The films rest here, all year —
            Isaiah 9, Luke 1 and 2, Matthew 2, and John 1.
          </span>
          <span className="mt-3 inline-block text-sm font-semibold text-gold-300 group-hover:text-gold-400">
            Open the Christmas shelf →
          </span>
        </span>
      </Link>
    </section>
  );
}
