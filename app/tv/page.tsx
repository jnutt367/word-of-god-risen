import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import TvHubShelves, { type TvCard } from "@/components/TvHubShelves";
import { dailyVerse, parseDateKey, plainDate, todayKeyEastern } from "@/lib/daily-verses";
import { verseTvFilms } from "@/lib/verse-tv";
import VineDressing from "@/components/VineDressing";
import TvAnonymousCount from "@/components/TvAnonymousCount";
import VerseAmenButton from "@/components/VerseAmenButton";

/* Today's verse is chosen by the calendar (Eastern, the
   family's today), so the hub renders per request. */
export const dynamic = "force-dynamic";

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
const ENOCH_SECOND: TvCard = { videoId: "LaYx3uxGcbM", thumb: "/images/hero-behold-earth-fixed-2026-12-28.jpg", thumbAlt: "Behold the Earth film art — Enoch teaching those seated before him over sunlit hills, 1 Enoch 2–4", title: "Behold the Earth — 1 Enoch 2–4", note: "Next in the series · Remastered widescreen · Watch on your TV" };

/* Enoch series shelf in story order (Jason, Dec 29, 2026):
   "the films should be on there in order so it makes sense
   1 through 5 so far." Each chapter grouped in order, Short
   and widescreen both on our own platform; widescreen leads
   each chapter on the couch screen. End cards hand forward:
   chapter 1 wide to 2-4 wide to chapter 5 wide, and Part 1
   to Part 2 to the widescreen. */
const ENOCH5_WIDE: TvCard = { videoId: "pfoiQEuBM4g", thumbAlt: "Light and Joy and Peace widescreen film art — Enoch with arms open over the green valley at sunrise, 1 Enoch 5", title: "Light and Joy and Peace — 1 Enoch 5 (Widescreen)", note: "Chapter 5 whole · Pan-out widescreen for the couch" };
const ENOCH5_PART2: TvCard = { videoId: "BH1bDHFxbiI", vertical: true, thumbAlt: "Light and Joy and Peace Part 2 film art — Enoch praying beneath the tree at sunrise, 1 Enoch 5:7-9", title: "Light and Joy and Peace Part 2 — 1 Enoch 5:7–9", note: "Chapter 5, Part 2 · Short", next: ENOCH5_WIDE };
const ENOCH5_PART1: TvCard = { videoId: "d6UGR9GvecM", vertical: true, thumbAlt: "Light and Joy and Peace Part 1 film art — Enoch standing over the green valley, 1 Enoch 5:1-6", title: "Light and Joy and Peace Part 1 — 1 Enoch 5:1–6", note: "Chapter 5, Part 1 · Short", next: ENOCH5_PART2 };
const ENOCH_SERIES: TvCard[] = [
  { videoId: "P90z8Am3uYY", thumb: "/images/cover-enoch-seven-male-2026-12-28.jpg", thumbAlt: "The Blessing of Enoch film art — Enoch with the seven angels in white with blue light, 1 Enoch 1", title: "The Blessing of Enoch — 1 Enoch 1 (Widescreen)", note: "Chapter 1 · Widescreen for the couch", next: ENOCH_SECOND },
  { videoId: "WQrqI5WZEPE", vertical: true, thumbAlt: "The Blessing of Enoch remastered Short film art — Enoch with the angels in white with blue light, 1 Enoch 1:1-7", title: "The Blessing of Enoch — 1 Enoch 1 (Remastered Short)", note: "Chapter 1 · Remastered Short" },
  { ...ENOCH_SECOND, title: "Behold the Earth — 1 Enoch 2–4 (Widescreen)", note: "Chapters 2–4 · Widescreen for the couch", next: ENOCH5_WIDE },
  { videoId: "7p2AXL_VmMg", vertical: true, thumb: "/images/enoch2-4-behold-the-earth-fixed-arm-2026-12-28.jpg", thumbAlt: "Behold the Earth film art — Enoch lifts his hand toward the stars over the green hills, 1 Enoch 2-4", title: "Behold the Earth — 1 Enoch 2–4 (Short)", note: "Chapters 2–4 · Short", next: ENOCH5_PART1 },
  ENOCH5_PART1,
  ENOCH5_PART2,
  ENOCH5_WIDE,
];

const FILMS: TvCard[] = [
  ENOCH_SECOND,
  { videoId: "P90z8Am3uYY", thumb: "/images/cover-enoch-seven-male-2026-12-28.jpg", thumbAlt: "The Blessing of Enoch film art — Enoch with the seven angels in white with blue light, no lettering, 1 Enoch 1", title: "The Blessing of Enoch — 1 Enoch 1", note: "Remastered widescreen · Watch on your TV", next: ENOCH_SECOND },
  { videoId: "z9pwCVw7Rf0", thumb: "/images/tv-mark1-clean.jpg", thumbAlt: "Jesus baptized in the Jordan, the Spirit descending like a dove, clean art with no lettering", title: "The Gospel of Mark — Chapter 1", note: "Animated film · Teddy reads the whole chapter" },
  { videoId: "4HTvhhFH_IU", vertical: true, thumb: "/images/tv-angels-news-clean.jpg", thumbAlt: "Gabriel in white with blue light before Zacharias in the temple, clean art with no lettering", title: "The Angel's News — Luke 1", note: "Gabriel comes to Zacharias and Mary" },
  { videoId: "-YRpfnbjWOU", thumb: "/images/hero-matthew-wise-men.jpg", title: "The Wise Men — Matthew 2", note: "Widescreen · the young child in Bethlehem" },
  { videoId: "rgfks9mX0aw", thumb: "/images/hero-john-word.jpg", title: "The Word Became Flesh — John 1", note: "In the beginning was the Word · Widescreen" },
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
  { videoId: "P90z8Am3uYY", thumb: "/images/cover-enoch-seven-male-2026-12-28.jpg", thumbAlt: "The Blessing of Enoch film art — Enoch with the seven angels in white with blue light, 1 Enoch 1", title: "The Blessing of Enoch — 1 Enoch 1", note: "All Things New · Blessing for the year ahead", next: ENOCH_SECOND },
  { href: "/verse-of-the-day", thumb: "/images/cover-revelation-city.jpg", thumbAlt: "John kneeling with open hands before the new Jerusalem shining with God's glory, Revelation 21", title: "Verse of the Day — Revelation 21:5", note: "Behold, I make all things new · A new verse every morning" },
  { ...ENOCH_SECOND, note: "All Things New · Wonder at God's world in the new year" },
];

const CHRISTMAS: TvCard[] = [
  { videoId: "WCWv1YzgdLA", vertical: true, thumb: "/images/hero-luke-manger.jpg", thumbAlt: "Baby Jesus in the pale limestone manger with Mary and Joseph, Isaiah 9:6", title: "The Promise — Isaiah 9:6", note: "Christmas at the Farm · For unto us a child is born" },
  { videoId: "4HTvhhFH_IU", vertical: true, thumb: "/images/tv-angels-news-clean.jpg", thumbAlt: "Gabriel in white with blue light before Zacharias in the temple, clean art with no lettering", title: "The Angel's News — Luke 1", note: "Christmas at the Farm · Gabriel comes to Zacharias and Mary" },
  { href: "/book/luke/1", thumb: "/images/hero-luke-manger.jpg", thumbAlt: "Baby Jesus in the pale limestone manger with Mary and Joseph, Luke 2", title: "The Birth of Jesus — Luke 2", note: "Christmas at the Farm · Read and hear the chapter" },
  { videoId: "-YRpfnbjWOU", thumb: "/images/hero-matthew-wise-men.jpg", thumbAlt: "The wise men following the star to the young child in Bethlehem, Matthew 2", title: "The Wise Men — Matthew 2", note: "Christmas at the Farm · Widescreen" },
  { videoId: "rgfks9mX0aw", thumb: "/images/hero-john-word.jpg", thumbAlt: "The Word became flesh, Mary and Joseph beside baby Jesus in the manger, John 1", title: "The Word Became Flesh — John 1", note: "Christmas at the Farm · Widescreen" },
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
  { videoId: "TzSyPBMJzHw", thumb: "/images/tv-genesis-canon-clean-hero-2026-12-28b.jpg", thumbAlt: "Genesis overview film art — Adam and Eve in the garden beneath the tree, THE beginning", title: "Genesis — THE Beginning", note: "Widescreen overview · Adam, Noah, Abraham, Joseph" },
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

const verseDoorClass =
  "flex min-h-14 items-center justify-center rounded-full border border-gold-500/45 bg-black/45 px-6 py-3 text-center text-base font-semibold text-gold-200 backdrop-blur-sm transition-colors motion-reduce:transition-none hover:bg-gold-500/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300";

/* Verse of the Day on Jesus TV (Jason, Dec 29, 2026): a classy
   quiet place under Search, before the shelves — today's verse
   big on the couch screen, hear/read doors into its whole
   chapter, matching films attached below when the catalog has
   them on that chapter, and one quiet Amen. */
function VerseOfDayTv() {
  const key = todayKeyEastern();
  const date = parseDateKey(key) ?? new Date();
  const { verse, background } = dailyVerse(date);
  const trimmed = verse.text.trim();
  const opensQuoted = /^["\u201C\u2018]/.test(trimmed);
  const closesQuoted = /["\u201D\u2019]$/.test(trimmed);
  const displayText = `${opensQuoted ? "" : "\u201C"}${trimmed}${closesQuoted ? "" : "\u201D"}`;
  return (
    <section
      aria-label={`Verse of the day, ${verse.ref}`}
      data-tv-verse-of-the-day="2026-12-29"
      className="pointer-events-auto relative mt-10 overflow-hidden rounded-3xl border border-gold-500/25 shadow-[0_10px_36px_rgba(0,0,0,0.35)]"
    >
      <Image
        src={background}
        alt="TruVINE Verse of the Day scene art, a quiet landscape under God's sky"
        fill
        sizes="(max-width: 768px) 100vw, 1600px"
        className="object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "linear-gradient(to bottom, rgba(8,18,12,0.58), rgba(8,18,12,0.38) 50%, rgba(8,18,12,0.7))" }}
      />
      <div className="relative px-6 py-10 text-center sm:px-10 sm:py-12">
        <Image
          src="/images/truvine-emblem-cleaned-transparent.png"
          alt="TruVINE emblem"
          width={249}
          height={192}
          className="mx-auto h-14 w-auto sm:h-16"
        />
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
          Verse of the Day
        </p>
        <p className="mt-2 text-sm font-medium text-cream-100/85">
          <time dateTime={key}>{plainDate(key)}</time>
        </p>
        <blockquote className="mx-auto mt-5 max-w-3xl font-scripture text-2xl italic leading-relaxed text-cream-50 sm:text-4xl sm:leading-snug">
          {displayText}
        </blockquote>
        <p className="mt-4 font-scripture text-lg font-bold text-gold-300 sm:text-xl">
          {verse.ref}
        </p>
        <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-cream-100/70">
          World English Bible, exactly as our reader prints it
        </p>
        <nav aria-label="Today's verse doors" className="mx-auto mt-7 flex max-w-2xl flex-wrap justify-center gap-3">
          <Link href={`${verse.href}?autoplay=1`} className={verseDoorClass} aria-label={`Hear ${verse.book} chapter ${verse.chapter} read aloud by Grandpa Teddy`}>
            Hear the whole chapter
          </Link>
          <Link href={verse.href} className={verseDoorClass} aria-label={`Read ${verse.book} chapter ${verse.chapter}`}>
            Read {verse.book} {verse.chapter}
          </Link>
          <Link href="/verse-of-the-day" className={verseDoorClass} aria-label="Open the Verse of the Day page to share or pin today's verse">
            Share or pin today&rsquo;s verse
          </Link>
        </nav>
        <p className="mx-auto mt-6 max-w-xl font-scripture text-base italic text-cream-100/85">
          Leave an Amen below to let us know you&rsquo;re here, family.
        </p>
        <VerseAmenButton dateKey={key} reference={verse.ref} showTodayCount />
      </div>
    </section>
  );
}

export default function TvHubPage() {
  const verseDate = parseDateKey(todayKeyEastern()) ?? new Date();
  const { verse: todaysVerse } = dailyVerse(verseDate);
  return (
    <main data-tv-build="tv-enoch-series-in-order-1-through-5-2026-12-29" className="relative mx-auto max-w-[1920px] overflow-x-clip bg-[#04101f] pb-14">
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
      {/* pointer-events-none: the emblem/title bar is decoration
          only — its gradient must never swallow a tap meant for
          the hero or a shelf card underneath (Dec 29, 2026). */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center gap-3 bg-gradient-to-b from-black/70 to-transparent px-4 pb-10 pt-5 sm:px-10">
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
        verseSection={<VerseOfDayTv />}
        verseFilms={verseTvFilms(todaysVerse)}
        hero={[
          {...FILMS[1],heroThumb:"/images/cover-enoch-seven-male-2026-12-28.jpg",heroPos:"50% 32%"},
          {...FILMS[0],heroThumb:"/images/hero-behold-earth-fixed-2026-12-28.jpg",heroPos:"35% 42%"},
          /* Genesis hero plays the actual film now (Jason, Dec 29,
             2026): THE Beginning widescreen in the hero, with the
             Genesis 1 read door kept right beside Play. */
          {videoId:"TzSyPBMJzHw",thumb:"/images/tv-genesis-canon-clean-hero-2026-12-28b.jpg",thumbAlt:"Genesis overview film art — Adam and Eve in the garden beneath the tree, THE beginning",title:"THE Beginning — Genesis Overview",note:"Widescreen film · Adam, Noah, Abraham, Joseph",readHref:"/book/genesis/0",readLabel:"Read Genesis 1",heroThumb:"/images/tv-genesis-canon-clean-hero-2026-12-28b.jpg",heroPos:"40% 38%"},
          {...ALL_NEW[2],heroThumb:"/images/cover-revelation-city.jpg",heroPos:"50% 45%"},
        ]}
        shelves={[
          /* Book Overviews right underneath Favorites (Jason,
             Dec 29, 2026): TvHubShelves renders Verse, Continue
             Watching, then Your Favorites before these shelves,
             so Overviews first here sits directly under Favorites
             (and directly under Continue/Verse when a device has
             no favorites yet) — nobody has to go looking for it.
             Genesis overview leads the shelf, 19 titles. */
          { heading: "Book Overviews — Widescreen Intros", cards: OVERVIEWS },
          { heading: "1 Enoch — The Series in Order, Chapters 1–5", cards: ENOCH_SERIES },
          { heading: "All Things New — Revelation 21:5", cards: ALL_NEW },
          { heading: "Films", cards: FILMS },
          { heading: "Christmas at the Farm", cards: CHRISTMAS },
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
