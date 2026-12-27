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
  { videoId: "-Z8JhsXdHKs", thumb: "/images/hero-behold-earth.jpg", thumbAlt: "Behold the Earth film art — Enoch in tree shade looking over sunlit hills, 1 Enoch 2–4", title: "Behold the Earth — 1 Enoch 2–4", note: "New clean series widescreen · Watch on your TV" },
  { videoId: "rXzcTiryNhk", thumb: "/images/hero-enoch-angels.jpg", thumbAlt: "The Blessing of Enoch film art — light breaking over Mount Sinai, 1 Enoch 1:1–7", title: "The Blessing of Enoch — 1 Enoch 1", note: "New clean series widescreen · Watch on your TV" },
  { videoId: "z9pwCVw7Rf0", thumb: "/images/mark-1-film-thumb.webp", thumbAlt: "The film's thumbnail: Jesus baptized in the Jordan, the Spirit descending like a dove, beneath the title The Gospel of Mark 1", title: "The Gospel of Mark — Chapter 1", note: "Animated film · Teddy reads the whole chapter" },
  { videoId: "utdU-RAgEik", vertical: true, thumb: "/images/luke1-angels-news-card.jpg", thumbAlt: "I Am Gabriel — Luke 1 film art: Gabriel in white with blue light, head whole, before Zacharias in the temple, title across the frame", title: "The Angel's News — Luke 1", note: "Gabriel comes to Zacharias and Mary" },
  { videoId: "9S1TDO7kpGY", thumb: "/images/hero-matthew-wise-men.jpg", title: "The Wise Men — Matthew 2", note: "Widescreen · the young child in Bethlehem" },
  { videoId: "7hubg_lmhHs", thumb: "/images/hero-john-word.jpg", title: "The Word Became Flesh — John 1", note: "In the beginning was the Word · Widescreen" },
  { videoId: "LM-1LI_6loE", thumb: "/images/hero-romans-surrender.jpg", title: "A Living Sacrifice — Romans 12:1", note: "Widescreen · Jason's surrender prayer" },
  { href: "/shorts", thumb: "/images/hero-enoch-angels.jpg", title: "All TruVINE Shorts", note: "Every film clip, searchable by word or verse" },
];

const CHAPTERS: TvCard[] = [
  { href: "/book/genesis/0", thumb: "/images/tv-genesis.jpg", title: "Genesis 1", note: "In the beginning, God created" },
  { href: "/book/psalms/0", thumb: "/images/tv-psalms.jpg", title: "Psalm 1", note: "Blessed is the man" },
  { href: "/book/john/0", thumb: "/images/hero-john-word.jpg", title: "John 1", note: "The Word became flesh" },
  { href: "/book/luke/0", thumb: "/images/luke1-angels-news-card.jpg", title: "Luke 1", note: "The angel's news" },
  { href: "/book/luke/1", thumb: "/images/hero-luke-manger.jpg", title: "Luke 2", note: "The birth of Jesus" },
  { href: "/book/enoch-1/0", thumb: "/images/hero-enoch-angels.jpg", title: "1 Enoch 1", note: "The blessing of Enoch" },
  { href: "/book/enoch-1/1", thumb: "/images/hero-behold-earth.jpg", title: "1 Enoch 2–4", note: "Behold the earth" },
  { href: "/", thumb: "/images/hero-enoch-angels.jpg", title: "Every Book & Chapter", note: "Read free, listen to Teddy, whole Bible" },
];

/* Every widescreen book intro/overview still standing (Jason,
   Dec 27, 2026): gathered here so he can audit each one on the
   TV and rule which need rebuilding in canon like Genesis
   (Genesis itself is scrapped/private, remake in canon). */
const OVERVIEWS: TvCard[] = [
  { videoId: "ss25lnDTJ4w", thumb: "/images/tv-exodus.jpg", title: "Exodus — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "4vfVQcsGNcQ", thumb: "/images/tv-leviticus.jpg", title: "Leviticus — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "fltORYK_p2w", thumb: "/images/tv-numbers.jpg", title: "Numbers — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "YBff3QHEt78", thumb: "/images/tv-deuteronomy.jpg", title: "Deuteronomy — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "ZQFSLZv5Wls", thumb: "/images/tv-joshua.jpg", title: "Joshua — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "kOYy8iCfIJ4", thumb: "/images/tv-judges.jpg", title: "Judges — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "0h1eoBeR4Jk", thumb: "/images/tv-ruth.jpg", title: "Ruth — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "_UubBkTvWxA", thumb: "/images/hero-matthew-wise-men.jpg", title: "Matthew — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "QvfQA7chtJA", thumb: "/images/mark-1-film-thumb.webp", title: "Mark — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "--URs_Ua24w", thumb: "/images/luke1-angels-news-card.jpg", title: "Luke — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "qdNbQKl_B8Q", thumb: "/images/hero-john-word.jpg", title: "John — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "QCF-t91FnQE", thumb: "/images/cover-parables.jpg", title: "Parables — Why Jesus Spoke in Parables", note: "Widescreen intro · audit for rebuild" },
  { videoId: "moyHe6xPBrY", thumb: "/images/cover-enoch-seven-v2.jpg", title: "1 Enoch — Reading Introduction", note: "Widescreen intro · audit for rebuild" },
  { videoId: "8wQ72lt6so4", thumb: "/images/tv-acts.jpg", title: "Acts — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "egkl73aftq4", thumb: "/images/hero-romans-surrender.jpg", title: "Romans — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "xIfwzTDCMZs", thumb: "/images/tv-corinthians-1.jpg", title: "1 Corinthians — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "7HpSEJkWI7Q", thumb: "/images/tv-corinthians-2.jpg", title: "2 Corinthians — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "9_RMky-_Uzk", thumb: "/images/tv-galatians.jpg", title: "Galatians — Overview", note: "Widescreen intro · audit for rebuild" },
];

const PRAISE: TvCard[] = [
  { videoId: "x2JBB-ytKiw", vertical: true, title: "Our God Is an Awesome God", note: "Praise & worship · Isaiah 40" },
  { videoId: "MD0fQRtrxI0", vertical: true, title: "Awesome God — Worship Verse", note: "Worship · a verse set big" },
  { videoId: "TtCQ2MT0W3E", vertical: true, title: "Bless the Lord, O My Soul", note: "Worship · Psalm 103" },
  { videoId: "0TOe7t4biaQ", vertical: true, title: "He Is Worthy", note: "Worship the Lamb · Revelation 5:12" },
  { href: "/every-light", thumb: "/images/hero-behold-earth.jpg", title: "Every Light", note: "Where God's Word is being opened" },
  { externalHref: "https://www.youtube.com/@TruVINE365", thumb: "/images/hero-enoch-angels.jpg", title: "TruVINE on YouTube", note: "The whole channel, big screen" },
];

export default function TvHubPage() {
  return (
    <main data-tv-build="cosmic-enoch-walk-zotiel-2026-12-27" className="relative mx-auto max-w-[1920px] overflow-x-clip bg-[#04101f] pb-14">
      {/* Cosmic heavens (Jason, Dec 27): what Enoch would see —
          deep azure, stars, reverent gold light. Pure CSS, no
          image weight on the Fire Stick; hero art rides above. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0"
        style={{background:
          "radial-gradient(1100px 520px at 82% 8%, rgba(212,175,55,.20), transparent 60%),"+
          "radial-gradient(900px 620px at 8% 42%, rgba(38,110,190,.28), transparent 62%),"+
          "radial-gradient(1000px 700px at 72% 88%, rgba(20,70,140,.30), transparent 65%),"+
          "linear-gradient(180deg,#061a33 0%,#04101f 38%,#030b18 100%)"}} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-90"
        style={{backgroundImage:
          "radial-gradient(1.5px 1.5px at 12% 18%, #fff 50%, transparent 51%),"+
          "radial-gradient(1px 1px at 28% 64%, #ffe9a8 50%, transparent 51%),"+
          "radial-gradient(2px 2px at 44% 26%, #fff 50%, transparent 51%),"+
          "radial-gradient(1px 1px at 61% 78%, #cfe6ff 50%, transparent 51%),"+
          "radial-gradient(1.5px 1.5px at 76% 34%, #fff 50%, transparent 51%),"+
          "radial-gradient(1px 1px at 89% 58%, #ffe9a8 50%, transparent 51%),"+
          "radial-gradient(1px 1px at 6% 86%, #cfe6ff 50%, transparent 51%),"+
          "radial-gradient(2px 2px at 94% 12%, #fff 50%, transparent 51%),"+
          "radial-gradient(1px 1px at 36% 92%, #fff 50%, transparent 51%),"+
          "radial-gradient(1.5px 1.5px at 54% 52%, #ffe9a8 50%, transparent 51%)",
          backgroundSize:"720px 720px,560px 560px,640px 640px,520px 520px,680px 680px,600px 600px,540px 540px,760px 760px,580px 580px,660px 660px"}} />
      {/* Enoch walks through the visions, book by book; Zotiel
          passes occasionally (Jason, Dec 27). Subtle, behind
          the shelves' reading plane, never over a card. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {["Genesis","Exodus","Psalms","Isaiah","Daniel","Matthew","John","Romans","Revelation"].map((b,i)=>(
          <span key={b} className="tv-vision-pulse absolute text-[11px] uppercase tracking-[0.3em] text-gold-300/70"
            style={{left:`${6+i*11}%`,top:`${58+(i%3)*11}%`,animationDelay:`${i*0.9}s`}}>{b}</span>))}
        <div className="tv-enoch-walk absolute bottom-[7vh] left-0 opacity-40">
          <div className="tv-enoch-bob">
            <svg width="86" height="150" viewBox="0 0 86 150"><circle cx="43" cy="20" r="13" fill="#e8dcc4"/><path d="M43 34 C30 44 26 78 22 146 L64 146 C60 78 56 44 43 34Z" fill="#d9c9a3"/><path d="M43 34 C36 52 34 92 35 146 L51 146 C52 92 50 52 43 34Z" fill="#b49b62"/><rect x="66" y="30" width="4" height="116" rx="2" fill="#8a6d3b"/></svg>
          </div>
        </div>
        <div className="tv-zotiel-pass absolute bottom-[16vh] left-0 opacity-0" style={{filter:"drop-shadow(0 0 18px rgba(96,165,250,.95))"}}>
          <svg width="76" height="140" viewBox="0 0 86 150"><circle cx="43" cy="20" r="15" fill="#dbeafe" opacity=".55"/><circle cx="43" cy="20" r="11" fill="#f8fafc"/><path d="M43 32 C31 42 27 76 23 146 L63 146 C59 76 55 42 43 32Z" fill="#f8fafc"/></svg>
        </div>
      </div>
      {/* Slim streaming-service top bar — no website hero copy.
          The featured film is the first thing a family meets. */}
      <header className="absolute inset-x-0 top-0 z-30 flex items-center gap-3 bg-gradient-to-b from-black/70 to-transparent px-4 pb-10 pt-5 sm:px-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/truvine-emblem-cleaned-transparent.png"
          alt="TruVINE emblem"
          className="ml-1 h-12 w-auto shrink-0 overflow-visible object-contain p-1.5"
        />
        <p className="text-lg font-bold uppercase tracking-[0.28em] text-cream-100">
          TruVINE <span className="text-gold-300">TV</span>
        </p>
      </header>
      <TvHubShelves
        hero={[
          {...FILMS[1],heroThumb:"/images/hero-enoch-angels.jpg",heroPos:"50% 32%"},
          {...FILMS[0],heroThumb:"/images/hero-behold-earth.jpg",heroPos:"42% 42%"},
          {...FILMS[5],heroThumb:"/images/hero-john-word.jpg",heroPos:"58% 45%"},
          {...FILMS[4],heroThumb:"/images/hero-matthew-wise-men.jpg",heroPos:"50% 42%"},
          {...FILMS[6],heroThumb:"/images/hero-romans-surrender.jpg",heroPos:"50% 62%"},
          {...CHAPTERS[4],title:"The Birth of Jesus — Luke 2",heroThumb:"/images/hero-luke-manger.jpg",heroPos:"55% 55%"},
        ]}
        shelves={[
          { heading: "Films", cards: FILMS },
          { heading: "Book Overviews — Widescreen Intros", cards: OVERVIEWS },
          { heading: "Chapters — Read & Hear", cards: CHAPTERS },
          { heading: "Praise & Family", cards: PRAISE },
        ]}
      />
      <footer className="relative z-40 mx-4 mt-14 border-t border-cream-100/10 pt-6 text-base leading-relaxed text-sage-300 sm:mx-10">
        <p>
          <em className="block pb-2">It&rsquo;s not because of what we did — it&rsquo;s because of what He does.</em><strong className="text-cream-100">Bookmark word-of-god-risen.vercel.app/tv</strong>{" "}
          on your Fire Stick or Google TV browser — one tap opens the hub.
          Remote arrows move the gold ring, OK plays, Back returns.
        </p>
      </footer>
    </main>
  );
}
