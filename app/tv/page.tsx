import type { Metadata } from "next";
import TvHubShelves, { type TvCard } from "@/components/TvHubShelves";
import VineDressing from "@/components/VineDressing";
import TvAnonymousCount from "@/components/TvAnonymousCount";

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

/* First Enoch hands to second in the app (Jason, Dec 28, 2026):
   when The Blessing of Enoch (1 Enoch 1) ends, its end card
   offers Behold the Earth (1 Enoch 2–4) and plays it right here
   in TruVINE TV — never out to YouTube. */
const ENOCH_SECOND: TvCard = { videoId: "-Z8JhsXdHKs", thumb: "/images/hero-behold-earth-fixed-2026-12-28.jpg", thumbAlt: "Behold the Earth film art — Enoch teaching those seated before him over sunlit hills, 1 Enoch 2–4", title: "Behold the Earth — 1 Enoch 2–4", note: "Next in the series · New clean series widescreen · Watch on your TV" };

const FILMS: TvCard[] = [
  ENOCH_SECOND,
  { videoId: "rXzcTiryNhk", thumb: "/images/cover-enoch-seven-male-2026-12-28.jpg", thumbAlt: "The Blessing of Enoch film art — Enoch with the seven angels in white with blue light, no lettering, 1 Enoch 1", title: "The Blessing of Enoch — 1 Enoch 1", note: "New clean series widescreen · Watch on your TV", next: ENOCH_SECOND },
  { videoId: "z9pwCVw7Rf0", thumb: "/images/tv-mark1-clean.jpg", thumbAlt: "Jesus baptized in the Jordan, the Spirit descending like a dove, clean art with no lettering", title: "The Gospel of Mark — Chapter 1", note: "Animated film · Teddy reads the whole chapter" },
  { videoId: "utdU-RAgEik", vertical: true, thumb: "/images/tv-angels-news-clean.jpg", thumbAlt: "Gabriel in white with blue light before Zacharias in the temple, clean art with no lettering", title: "The Angel's News — Luke 1", note: "Gabriel comes to Zacharias and Mary" },
  { videoId: "9S1TDO7kpGY", thumb: "/images/hero-matthew-wise-men.jpg", title: "The Wise Men — Matthew 2", note: "Widescreen · the young child in Bethlehem" },
  { videoId: "7hubg_lmhHs", thumb: "/images/hero-john-word.jpg", title: "The Word Became Flesh — John 1", note: "In the beginning was the Word · Widescreen" },
  { videoId: "LM-1LI_6loE", thumb: "/images/hero-romans-surrender.jpg", title: "A Living Sacrifice — Romans 12:1", note: "Widescreen · Jason's surrender prayer" },
  { href: "/shorts", thumb: "/images/cover-enoch-seven-male-2026-12-28.jpg", title: "All TruVINE Shorts", note: "Every film clip, searchable by word or verse" },
];

/* All Things New front shelf (Jason, Dec 28, 2026): New Year
   leads the hub; Christmas films rest on their own shelf below,
   findable all year, nothing deleted or unlisted. */
/* Living Sacrifice removed from this first shelf and the hero
   Dec 28, 2026 (Jason: outdated, off-style art, not Teddy).
   The film itself is not deleted or unlisted. */
const ALL_NEW: TvCard[] = [
  { href: "/book/genesis/0", thumb: "/images/tv-genesis-begin-again-treated-2026-12-28.jpg", thumbAlt: "Canon Adam and Eve in the Garden of Eden at sunrise holding ivory-gold fruit, Genesis chapter 1", title: "Begin Again — Genesis 1", note: "All Things New · Start the whole Bible read aloud, free" },
  { videoId: "rXzcTiryNhk", thumb: "/images/cover-enoch-seven-male-2026-12-28.jpg", thumbAlt: "The Blessing of Enoch film art — Enoch with the seven angels in white with blue light, 1 Enoch 1", title: "The Blessing of Enoch — 1 Enoch 1", note: "All Things New · Blessing for the year ahead", next: ENOCH_SECOND },
  { href: "/verse-of-the-day", thumb: "/images/cover-revelation-city.jpg", thumbAlt: "John kneeling with open hands before the new Jerusalem shining with God's glory, Revelation 21", title: "Verse of the Day — Revelation 21:5", note: "Behold, I make all things new · A new verse every morning" },
  { ...ENOCH_SECOND, note: "All Things New · Wonder at God's world in the new year" },
];

const CHRISTMAS: TvCard[] = [
  { videoId: "WCWv1YzgdLA", vertical: true, thumb: "/images/hero-luke-manger.jpg", thumbAlt: "Baby Jesus in the pale limestone manger with Mary and Joseph, Isaiah 9:6", title: "The Promise — Isaiah 9:6", note: "Christmas at the Farm · For unto us a child is born" },
  { videoId: "utdU-RAgEik", vertical: true, thumb: "/images/tv-angels-news-clean.jpg", thumbAlt: "Gabriel in white with blue light before Zacharias in the temple, clean art with no lettering", title: "The Angel's News — Luke 1", note: "Christmas at the Farm · Gabriel comes to Zacharias and Mary" },
  { href: "/book/luke/1", thumb: "/images/hero-luke-manger.jpg", thumbAlt: "Baby Jesus in the pale limestone manger with Mary and Joseph, Luke 2", title: "The Birth of Jesus — Luke 2", note: "Christmas at the Farm · Read and hear the chapter" },
  { videoId: "9S1TDO7kpGY", thumb: "/images/hero-matthew-wise-men.jpg", thumbAlt: "The wise men following the star to the young child in Bethlehem, Matthew 2", title: "The Wise Men — Matthew 2", note: "Christmas at the Farm · Widescreen" },
  { videoId: "7hubg_lmhHs", thumb: "/images/hero-john-word.jpg", thumbAlt: "The Word became flesh, Mary and Joseph beside baby Jesus in the manger, John 1", title: "The Word Became Flesh — John 1", note: "Christmas at the Farm · Widescreen" },
  { href: "/christmas", thumb: "/images/hero-luke-manger.jpg", thumbAlt: "Christmas at the Farm shelf art, baby Jesus in the manger", title: "Christmas at the Farm — All Films", note: "The Christmas shelf in the app, all year" },
];

const CHAPTERS: TvCard[] = [
  { href: "/book/genesis/0", thumb: "/images/tv-genesis-begin-again-treated-2026-12-28.jpg", title: "Genesis 1", note: "In the beginning, God created" },
  { href: "/book/psalms/0", thumb: "/images/tv-psalms.jpg", title: "Psalm 1", note: "Blessed is the man" },
  { href: "/book/john/0", thumb: "/images/hero-john-word.jpg", title: "John 1", note: "The Word became flesh" },
  { href: "/book/luke/0", thumb: "/images/tv-angels-news-clean.jpg", title: "Luke 1", note: "The angel's news" },
  { href: "/book/luke/1", thumb: "/images/hero-luke-manger.jpg", title: "Luke 2", note: "The birth of Jesus" },
  { href: "/book/enoch-1/0", thumb: "/images/cover-enoch-seven-male-2026-12-28.jpg", title: "1 Enoch 1", note: "The blessing of Enoch" },
  { href: "/book/enoch-1/1", thumb: "/images/hero-behold-earth-fixed-2026-12-28.jpg", title: "1 Enoch 2–4", note: "Behold the earth" },
  { href: "/", thumb: "/images/cover-enoch-seven-male-2026-12-28.jpg", title: "Every Book & Chapter", note: "Read free, listen to Teddy, whole Bible" },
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
  { videoId: "QvfQA7chtJA", thumb: "/images/cover-mark-storm-v2.jpg", title: "Mark — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "--URs_Ua24w", thumb: "/images/hero-luke-manger.jpg", title: "Luke — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "qdNbQKl_B8Q", thumb: "/images/hero-john-word.jpg", title: "John — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "QCF-t91FnQE", thumb: "/images/cover-parables.jpg", title: "Parables — Why Jesus Spoke in Parables", note: "Widescreen intro · audit for rebuild" },
  { videoId: "moyHe6xPBrY", thumb: "/images/cover-enoch-seven-male-2026-12-28.jpg", title: "1 Enoch — Reading Introduction", note: "Widescreen intro · audit for rebuild" },
  { videoId: "8wQ72lt6so4", thumb: "/images/tv-acts.jpg", title: "Acts — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "egkl73aftq4", thumb: "/images/hero-romans-surrender.jpg", title: "Romans — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "xIfwzTDCMZs", thumb: "/images/tv-corinthians-1.jpg", title: "1 Corinthians — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "7HpSEJkWI7Q", thumb: "/images/tv-corinthians-2.jpg", title: "2 Corinthians — Overview", note: "Widescreen intro · audit for rebuild" },
  { videoId: "9_RMky-_Uzk", thumb: "/images/tv-galatians.jpg", title: "Galatians — Overview", note: "Widescreen intro · audit for rebuild" },
];

const PRAISE: TvCard[] = [
  { videoId: "x2JBB-ytKiw", vertical: true, thumb: "/images/tv-awesome-god-clean.jpg", title: "Our God Is an Awesome God", note: "Praise & worship · Isaiah 40" },
  { videoId: "MD0fQRtrxI0", vertical: true, thumb: "/images/tv-worship-verse-clean.jpg", title: "Awesome God — Worship Verse", note: "Worship · a verse set big" },
  { videoId: "TtCQ2MT0W3E", vertical: true, thumb: "/images/tv-psalms.jpg", title: "Bless the Lord, O My Soul", note: "Worship · Psalm 103" },
  { videoId: "0TOe7t4biaQ", vertical: true, thumb: "/images/cover-revelation-city.jpg", title: "He Is Worthy", note: "Worship the Lamb · Revelation 5:12" },
  { href: "/every-light", thumb: "/images/hero-behold-earth.jpg", title: "Every Light", note: "Where God's Word is being opened" },
  { externalHref: "https://www.youtube.com/@TruVINE365", thumb: "/images/cover-enoch-seven-male-2026-12-28.jpg", title: "TruVINE on YouTube", note: "The whole channel, big screen" },
];

export default function TvHubPage() {
  return (
    <main data-tv-build="tv-all-things-new-behold-earth-fourth-2026-12-28" className="relative mx-auto max-w-[1920px] overflow-x-clip bg-[#04101f] pb-14">
      {/* Heavens Enoch saw (Jason, Dec 27): really good art
          depicting the heavens of his visions — no Enoch figure,
          no walking character. Fixed art behind the shelves with
          a deep-azure veil so cards and text stay readable. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/tv-heavens-enoch-visions.jpg" alt="" className="h-full w-full object-cover object-[50%_38%]" />
        <div className="absolute inset-0" style={{background:"linear-gradient(180deg,rgba(3,11,24,.18) 0%,rgba(3,11,24,.55) 42%,rgba(3,11,24,.88) 78%,#030b18 100%)"}} />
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
      <VineDressing />
      <TvHubShelves
        hero={[
          {...FILMS[1],heroThumb:"/images/cover-enoch-seven-male-2026-12-28.jpg",heroPos:"50% 32%"},
          {...FILMS[0],heroThumb:"/images/hero-behold-earth-fixed-2026-12-28.jpg",heroPos:"35% 42%"},
          {...ALL_NEW[0],heroThumb:"/images/tv-genesis-canon-clean-hero-2026-12-28b.jpg",heroPos:"40% 38%"},
          {...ALL_NEW[2],heroThumb:"/images/cover-revelation-city.jpg",heroPos:"50% 45%"},
        ]}
        shelves={[
          { heading: "All Things New — Revelation 21:5", cards: ALL_NEW },
          { heading: "Films", cards: FILMS },
          { heading: "Christmas at the Farm", cards: CHRISTMAS },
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
        <TvAnonymousCount />
      </footer>
    </main>
  );
}
