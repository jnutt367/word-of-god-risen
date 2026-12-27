import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "TruVINE TV Hub",
  description:
    "TruVINE and Word of God Risen on the big screen — films, chapters to read and hear, and praise, made for the Fire Stick and Google TV remote.",
  alternates: { canonical: "/tv" },
};

/* The TV hub (Jason, Dec 26, 2026): one bookmark on the Fire
   Stick / Google TV browser opens the whole family room —
   films, chapters, praise — in big remote-friendly cards.
   It is not because of what we did; it is because of what
   He does. Bookmark: word-of-god-risen.vercel.app/tv */

type Card = { href: string; title: string; note: string; external?: boolean };

const FILMS: Card[] = [
  { href: "https://www.youtube.com/watch?v=JD9W1_gy0Hw", title: "Behold the Earth — 1 Enoch 2–4", note: "Widescreen movie · for the whole family", external: true },
  { href: "https://www.youtube.com/watch?v=z9pwCVw7Rf0", title: "The Gospel of Mark — Chapter 1", note: "Animated film · Teddy reads the whole chapter", external: true },
  { href: "https://www.youtube.com/watch?v=utdU-RAgEik", title: "The Angel's News — Luke 1", note: "Gabriel comes to Zacharias and Mary", external: true },
  { href: "https://www.youtube.com/watch?v=9S1TDO7kpGY", title: "The Wise Men — Matthew 2", note: "Widescreen · the young child in Bethlehem", external: true },
  { href: "https://www.youtube.com/watch?v=kzeQLqN9kIQ", title: "The Word Became Flesh — John 1", note: "In the beginning was the Word", external: true },
  { href: "https://www.youtube.com/watch?v=LM-1LI_6loE", title: "A Living Sacrifice — Romans 12:1", note: "Widescreen · Jason's surrender prayer", external: true },
  { href: "/shorts", title: "All TruVINE Shorts", note: "Every film clip, searchable by word or verse" },
];

const CHAPTERS: Card[] = [
  { href: "/book/genesis/0", title: "Genesis 1", note: "In the beginning, God created" },
  { href: "/book/psalms/0", title: "Psalm 1", note: "Blessed is the man" },
  { href: "/book/john/0", title: "John 1", note: "The Word became flesh" },
  { href: "/book/luke/0", title: "Luke 1", note: "The angel's news" },
  { href: "/book/luke/1", title: "Luke 2", note: "The birth of Jesus" },
  { href: "/book/enoch-1/0", title: "1 Enoch 1", note: "The blessing of Enoch" },
  { href: "/book/enoch-1/1", title: "1 Enoch 2–4", note: "Behold the earth" },
  { href: "/", title: "Every Book & Chapter", note: "Read free, listen to Teddy, whole Bible" },
];

const PRAISE: Card[] = [
  { href: "https://www.youtube.com/watch?v=x2JBB-ytKiw", title: "Our God Is an Awesome God", note: "Praise & worship · Isaiah 40", external: true },
  { href: "https://www.youtube.com/watch?v=MD0fQRtrxI0", title: "Awesome God — Worship Verse", note: "Worship · a verse set big", external: true },
  { href: "https://www.youtube.com/watch?v=TtCQ2MT0W3E", title: "Bless the Lord, O My Soul", note: "Worship · Psalm 103", external: true },
  { href: "https://www.youtube.com/watch?v=0TOe7t4biaQ", title: "He Is Worthy", note: "Worship the Lamb · Revelation 5:12", external: true },
  { href: "/every-light", title: "Every Light", note: "Where God's Word is being opened" },
  { href: "https://www.youtube.com/@TruVINE365", title: "TruVINE on YouTube", note: "The whole channel, big screen", external: true },
];

function Shelf({ heading, cards }: { heading: string; cards: Card[] }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-3xl text-cream-100 sm:text-4xl">{heading}</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) =>
          c.external ? (
            <a key={c.href + c.title} href={c.href} target="_blank" rel="noopener noreferrer"
              className="block min-h-32 rounded-2xl border border-gold-500/25 bg-vineyard-900/80 p-6 hover:border-gold-300">
              <span className="text-2xl" aria-hidden="true">▶</span>
              <span className="mt-2 block font-display text-2xl leading-snug text-cream-100">{c.title}</span>
              <span className="mt-2 block text-base text-sage-300">{c.note}</span>
            </a>
          ) : (
            <Link key={c.href + c.title} href={c.href}
              className="block min-h-32 rounded-2xl border border-gold-500/25 bg-vineyard-900/80 p-6 hover:border-gold-300">
              <span className="text-2xl" aria-hidden="true">📖</span>
              <span className="mt-2 block font-display text-2xl leading-snug text-cream-100">{c.title}</span>
              <span className="mt-2 block text-base text-sage-300">{c.note}</span>
            </Link>
          ),
        )}
      </div>
    </section>
  );
}

export default function TvHubPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-400">
        TruVINE · Word of God Risen
      </p>
      <h1 className="mt-2 font-display text-5xl text-cream-100 sm:text-6xl">
        TV <span className="text-truvine-gradient">Hub</span>
      </h1>
      <p className="mt-4 max-w-3xl text-xl leading-relaxed text-sage-200">
        Films, chapters, and praise for the whole family on the big screen.
        It&rsquo;s not because of what we did — it&rsquo;s because of what He does.
      </p>
      <p className="mt-5 max-w-3xl rounded-2xl border border-gold-500/30 bg-vineyard-900/80 p-5 text-lg leading-relaxed text-cream-100">
        📺 <strong>Bookmark this page on your Fire Stick or Google TV</strong> —
        open the Silk or TV browser, go to{" "}
        <strong>word-of-god-risen.vercel.app/tv</strong>, and save it as a
        bookmark/favorite. Next time, one tap opens the hub. Use the remote
        arrows to move the gold ring, OK to select, Back to return.
      </p>
      <Shelf heading="🎬 Films" cards={FILMS} />
      <Shelf heading="📖 Chapters — read & hear" cards={CHAPTERS} />
      <Shelf heading="🙌 Praise & family" cards={PRAISE} />
    </main>
  );
}
