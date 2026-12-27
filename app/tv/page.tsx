import type { Metadata } from "next";
import TvHubShelves, { type TvCard } from "@/components/TvHubShelves";

export const metadata: Metadata = {
  title: "TruVINE TV Hub",
  description:
    "TruVINE and Word of God Risen on the big screen — films, chapters to read and hear, and praise, made for the Fire Stick and Google TV remote.",
  alternates: { canonical: "/tv" },
};

/* The TV hub (Jason, Dec 26, 2026): one bookmark on the Fire
   Stick / Google TV browser opens the whole family room —
   films, chapters, praise — in big remote-friendly cards.
   Films play HERE in the app (Dec 27, 2026), widescreen on the
   big screen just like Shorts in the app; Back returns to the
   hub. It is not because of what we did; it is because of what
   He does. Bookmark: word-of-god-risen.vercel.app/tv */

const FILMS: TvCard[] = [
  { videoId: "JD9W1_gy0Hw", thumbAlt: "Behold the Earth film art — Enoch lifts his hand toward the stars and moon over the green hills, teaching those seated before him, 1 Enoch 2–4", title: "Behold the Earth — 1 Enoch 2–4", note: "Widescreen movie · for the whole family" },
  { videoId: "z9pwCVw7Rf0", thumb: "/images/mark-1-film-thumb.webp", thumbAlt: "The film's thumbnail: Jesus baptized in the Jordan, the Spirit descending like a dove, beneath the title The Gospel of Mark 1", title: "The Gospel of Mark — Chapter 1", note: "Animated film · Teddy reads the whole chapter" },
  { videoId: "utdU-RAgEik", vertical: true, title: "The Angel's News — Luke 1", note: "Gabriel comes to Zacharias and Mary" },
  { videoId: "9S1TDO7kpGY", title: "The Wise Men — Matthew 2", note: "Widescreen · the young child in Bethlehem" },
  { videoId: "kzeQLqN9kIQ", vertical: true, title: "The Word Became Flesh — John 1", note: "In the beginning was the Word" },
  { videoId: "LM-1LI_6loE", title: "A Living Sacrifice — Romans 12:1", note: "Widescreen · Jason's surrender prayer" },
  { href: "/shorts", title: "All TruVINE Shorts", note: "Every film clip, searchable by word or verse" },
];

const CHAPTERS: TvCard[] = [
  { href: "/book/genesis/0", thumb: "/images/cover-genesis.jpg", thumbClassName: "scale-[1.55]", title: "Genesis 1", note: "In the beginning, God created" },
  { href: "/book/psalms/0", thumb: "/images/cover-psalms.jpg", title: "Psalm 1", note: "Blessed is the man" },
  { href: "/book/john/0", thumb: "/images/cover-john-1.jpg", title: "John 1", note: "The Word became flesh" },
  { href: "/book/luke/0", thumb: "/images/cover-luke-field.jpg", title: "Luke 1", note: "The angel's news" },
  { href: "/book/luke/1", thumb: "/images/cover-luke-nativity.jpg", title: "Luke 2", note: "The birth of Jesus" },
  { href: "/book/enoch-1/0", thumb: "/images/cover-enoch-1.jpg", title: "1 Enoch 1", note: "The blessing of Enoch" },
  { href: "/book/enoch-1/1", thumb: "/images/cover-enoch-1.jpg", title: "1 Enoch 2–4", note: "Behold the earth" },
  { href: "/", title: "Every Book & Chapter", note: "Read free, listen to Teddy, whole Bible" },
];

const PRAISE: TvCard[] = [
  { videoId: "x2JBB-ytKiw", vertical: true, title: "Our God Is an Awesome God", note: "Praise & worship · Isaiah 40" },
  { videoId: "MD0fQRtrxI0", vertical: true, title: "Awesome God — Worship Verse", note: "Worship · a verse set big" },
  { videoId: "TtCQ2MT0W3E", vertical: true, title: "Bless the Lord, O My Soul", note: "Worship · Psalm 103" },
  { videoId: "0TOe7t4biaQ", vertical: true, title: "He Is Worthy", note: "Worship the Lamb · Revelation 5:12" },
  { href: "/every-light", title: "Every Light", note: "Where God's Word is being opened" },
  { externalHref: "https://www.youtube.com/@TruVINE365", title: "TruVINE on YouTube", note: "The whole channel, big screen" },
];

export default function TvHubPage() {
  return (
    <main className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6">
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
      <TvHubShelves
        hero={FILMS[0]}
        shelves={[
          { heading: "🎬 Films", cards: FILMS },
          { heading: "📖 Chapters — read & hear", cards: CHAPTERS },
          { heading: "🙌 Praise & family", cards: PRAISE },
        ]}
      />
      <p className="mt-12 max-w-3xl rounded-2xl border border-gold-500/30 bg-vineyard-900/80 p-5 text-lg leading-relaxed text-cream-100">
        📺 <strong>Bookmark this page on your Fire Stick or Google TV</strong> —
        open the Silk or TV browser, go to{" "}
        <strong>word-of-god-risen.vercel.app/tv</strong>, and save it as a
        bookmark/favorite. Next time, one tap opens the hub. Films play
        right here in the app. Use the remote arrows to move the gold
        ring, OK to play, Back to return.
      </p>
    </main>
  );
}
