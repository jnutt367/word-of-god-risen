"use client";

import { useEffect, useState } from "react";
import YouTubeThumb from "./YouTubeThumb";
import { useVideoChoice, VideoChoiceModal } from "./VideoChoice";

/**
 * The Praise & Worship shelf (Jason, Dec 17, 2026: "we need a
 * praise and worship section on the app that features the
 * shorts that these people used to love to see").
 *
 * Before the story films, TruVINE grew on worship: a verse set
 * big over beautiful scenery, a hymn underneath, a small card
 * of faith to carry through the day. Many of the family first
 * subscribed in that season — and stayed. This shelf is those
 * Shorts, gathered on the app they helped build, so the worship
 * they came for is here waiting for them. The new branded
 * praise & worship series joins this same shelf as it
 * publishes.
 *
 * The list below is the worship era's own, chosen from the
 * channel's records and verified one by one against YouTube's
 * oEmbed endpoint on Dec 17, 2026 — every id here answered
 * with its live title and a portrait (Short) frame; a video
 * that no longer exists does not stand here. Titles are the
 * channel's own, carried in this file because the /api/shorts
 * feed only names the newest Shorts; the feed still speaks
 * over them wherever it names one, exactly as the Global
 * Bible Month carousel lets it.
 *
 * The build is the Bible Month carousel's own: one compact
 * horizontal snap-scroll row, real YouTube thumbnails, the
 * gold play bubble, and the app's one video door on every
 * card (VideoChoice). No autoplay, no motion of its own —
 * the only movement is the visitor's swipe.
 */

type PraiseWatchEntry = {
  /** The card's small gold label — the kind of piece it is,
   * with its passage where the title carries one. */
  label: string;
  id: string;
  /** The Short's own title, as YouTube serves it. */
  title: string;
};

const PRAISE_WATCH: PraiseWatchEntry[] = [
  { label: "Worship", id: "MD0fQRtrxI0", title: "Our God Is an Awesome God | Worship Bible Verse 🕊️" },
  { label: "Worship · Psalm 103", id: "TtCQ2MT0W3E", title: "Bless the Lord, O My Soul | Worship Bible Verse — Psalm 103 🙏" },
  { label: "Worship · Revelation 5", id: "0TOe7t4biaQ", title: "He Is Worthy | Worship the Lamb — Revelation 5:12 🙏" },
  { label: "Bible Verse", id: "jOjT2m2tOPE", title: "God Will Expose the Truth | Bible Verse for Betrayal & Discernment 🙏" },
  { label: "Bible Verse · Psalm 23", id: "GNeou7j-yzk", title: "I Will Fear No Evil | Bible Verse for Fear — Psalm 23:4 🦅" },
  { label: "Bible Verse · Psalm 55", id: "QTq5gpe9kIs", title: "Cast Your Burdens on the Lord | Bible Verse for Stress — Psalm 55:22" },
  { label: "Bible Verse", id: "G-8rcExz8m8", title: "Be Confident in Your Faith | Bible Verse for Doubt 🙏" },
  { label: "Bible Verse · James 1", id: "Lp3tYa6cQqg", title: "Need Wisdom? Ask God | Bible Verse for Decisions — James 1:5" },
  { label: "Bible Verse · Psalm 23", id: "WlmKeOjGyuM", title: "You Restore My Soul | Bible Verse for Hard Seasons — Psalm 23:3 🙏" },
  { label: "Faith Card", id: "lE9YhCfwgd0", title: "Something BIG IN 2026! Happy New Year 🎊" },
  { label: "Faith Card", id: "5KhQmavRqM0", title: "God is with you...DO NOT 🚫 FEAR" },
  { label: "Faith Card", id: "u_I2AaeJMqU", title: "Bear Much Fruit" },
  { label: "Faith Card", id: "cH828C2CfYw", title: "Do right, love kindness, and BE humble." },
  { label: "Faith Card", id: "NM7G-T8-Cg4", title: "set your mind on things above" },
  { label: "Faith Card", id: "5z4Ykzlqk2w", title: "God is good." },
  { label: "Bible Verse · Matthew 11", id: "rXmTfq_cpnw", title: "\"Come to Me, all who are weary and burdened, and I will give you rest.\" — Matthew 11:28 🙏" },
  { label: "Faith Card", id: "fzTVUr39Yso", title: "Come to me! the Lord" },
  { label: "Praise · Psalm 42", id: "xE08XIY7Vjc", title: "Psalm 42: I will put my hope in God" },
  { label: "Praise", id: "2ifPdkekuXw", title: "Give God all the praise, always🙌🏼" },
];

/**
 * One carousel card — the journey tile's sibling: the same
 * real thumbnail YouTube serves, the same gold play bubble,
 * the same tap, with the kind label riding above the title.
 * The thumbnail image itself is decorative (alt="") because
 * the button's aria-label names the film whole.
 */
function PraiseTile({
  label,
  id,
  title,
}: PraiseWatchEntry) {
  const choice = useVideoChoice();

  return (
    <>
      <button
        type="button"
        onClick={choice.openChoice}
        aria-haspopup="dialog"
        aria-label={`Watch here in the app — ${label}: ${title}`}
        className="group block w-28 shrink-0 snap-start cursor-pointer text-left sm:w-32"
      >
        <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-gold-500/15 bg-vineyard-900">
          <YouTubeThumb id={id} />
          <div className="absolute inset-0 bg-gradient-to-t from-vineyard-950/80 via-transparent to-transparent" />
          <span
            aria-hidden="true"
            className="watch-bubble-glow absolute top-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full border border-gold-400/70 bg-vineyard-900 shadow-lg transition-transform duration-300 group-hover:scale-110"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 ml-0.5"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M8 5.5v13l11-6.5-11-6.5z"
                fill="var(--color-gold-400)"
              />
            </svg>
          </span>
        </div>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-gold-300">
          {label}
        </p>
        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-sage-300 group-hover:text-gold-300">
          {title}
        </p>
      </button>
      {choice.open && (
        <VideoChoiceModal
          onClose={choice.closeChoice}
          videoId={id}
          title={title}
          youtubeUrl={`https://www.youtube.com/shorts/${id}`}
          vertical
        />
      )}
    </>
  );
}

export default function PraiseWorshipCarousel() {
  // Card titles stand as verified in PRAISE_WATCH; the shelf's
  // live source — /api/shorts — speaks over them wherever it
  // names a title, so a retitled Short renames its card here
  // on its own, the same courtesy the journey row keeps.
  const [cardTitles, setCardTitles] = useState<Record<string, string>>(
    () => Object.fromEntries(PRAISE_WATCH.map((v) => [v.id, v.title])),
  );
  useEffect(() => {
    fetch("/api/shorts")
      .then((r) => r.json())
      .then((d) => {
        const items = (d.items ?? []) as { id: string; title: string }[];
        if (items.length === 0) return;
        setCardTitles((prev) => {
          const next = { ...prev };
          for (const item of items) {
            if (item.id && item.title) next[item.id] = item.title;
          }
          return next;
        });
      })
      .catch(() => {
        /* the verified titles already stand — the row keeps them */
      });
  }, []);
  const cards = PRAISE_WATCH.map((entry) => ({
    ...entry,
    title: cardTitles[entry.id] ?? entry.title,
  }));
  if (cards.length === 0) return null;
  return (
    <section
      aria-label="Praise and worship — the worship Shorts from TruVINE's first season"
      className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 sm:pt-12"
    >
      <p className="text-center text-sm font-semibold uppercase tracking-[0.22em] text-gold-300">
        Praise &amp; Worship
      </p>
      <h2 className="mt-3 text-center font-display text-2xl text-cream-50 sm:text-3xl">
        The Shorts That Built the Family
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-center text-sage-200">
        Before the story films, there were these: a verse lifted
        high, a hymn underneath, a moment of praise in the middle
        of the day. Many of this family first found TruVINE right
        here — so here they rest, gathered for you. Swipe through
        and worship.
      </p>
      <div className="-mx-4 mt-6 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        <div
          className="flex snap-x snap-mandatory gap-3"
          style={{ width: "max-content" }}
        >
          {cards.map((v) => (
            <PraiseTile
              key={v.id}
              label={v.label}
              id={v.id}
              title={v.title}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
