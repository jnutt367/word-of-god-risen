import Image from "next/image";
import Link from "next/link";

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

const CARDS = [
  {
    href: "/tv",
    img: "/images/hero-romans-surrender.jpg",
    alt: "A Living Sacrifice film art for Romans 12:1, a surrendered life offered to Jesus",
    title: "A Living Sacrifice",
    note: "Romans 12:1 · Watch the surrender film on TruVINE TV",
  },
  {
    href: "/verse-of-the-day",
    img: "/images/cover-revelation-city.jpg",
    alt: "The new Jerusalem shining with God's glory, Revelation 21",
    title: "Verse of the Day",
    note: "A new verse every morning · Hear, read, and share it free",
  },
  {
    href: "/book/enoch-1/0",
    img: "/images/hero-enoch-angels.jpg",
    alt: "Enoch with the seven angels in white with blue light, 1 Enoch chapter 1",
    title: "The Blessing of Enoch",
    note: "1 Enoch 1 · Read and hear the blessing for the new year",
  },
  {
    href: "/book/genesis/0",
    img: "/images/tv-genesis.jpg",
    alt: "Genesis chapter 1 film art, in the beginning God created the heavens and the earth",
    title: "Begin Again in Genesis",
    note: "Genesis 1 · Start the whole Bible read aloud, free",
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
        begin the year surrendered, in the Word, every day.
      </p>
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
      <p className="mt-6 text-center">
        <Link
          href="/christmas"
          className="inline-block rounded-full border border-cream-100/25 px-4 py-2.5 text-sm font-semibold text-cream-100 transition-colors hover:border-gold-400 hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
        >
          Christmas at the Farm — the films rest here, all year →
        </Link>
      </p>
    </section>
  );
}
