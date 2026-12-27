"use client";

import Link from "next/link";
import { useVideoChoice, VideoChoiceModal } from "./VideoChoice";

/**
 * TruVINE TV hub shelves (Jason, Dec 27, 2026): a film card plays
 * HERE, inside the app — the widescreen version on the big screen,
 * just like a Short plays in the app on the phone. It never carries
 * the family off to YouTube; "Open in YouTube" rests beside the
 * player as an offer. Remote: arrows move the gold ring, OK plays,
 * Back closes the film and returns to the hub. Chapter cards stay
 * ordinary in-app links; the channel card is the one true exit.
 */

export type TvCard = {
  title: string;
  note: string;
  /** In-app chapter/page link. */
  href?: string;
  /** YouTube video played in-app when selected. */
  videoId?: string;
  /** Shorts are 9:16; widescreen films are 16:9. */
  vertical?: boolean;
  /** True external exit (the YouTube channel itself). */
  externalHref?: string;
};

function TvCardItem({ card }: { card: TvCard }) {
  const choice = useVideoChoice();
  const inner = (
    <>
      <span className="text-2xl" aria-hidden="true">
        {card.videoId ? "▶" : card.externalHref ? "▶" : "📖"}
      </span>
      <span className="mt-2 block font-display text-2xl leading-snug text-cream-100">
        {card.title}
      </span>
      <span className="mt-2 block text-base text-sage-300">{card.note}</span>
      {card.videoId && (
        <span className="mt-2 block text-sm font-semibold text-gold-300">
          Plays here in the app
        </span>
      )}
    </>
  );
  const cls =
    "block min-h-32 w-full cursor-pointer rounded-2xl border border-gold-500/25 bg-vineyard-900/80 p-6 text-left hover:border-gold-300";

  if (card.videoId) {
    return (
      <>
        <button
          type="button"
          onClick={choice.openChoice}
          aria-haspopup="dialog"
          aria-label={`Play here in the app — ${card.title}`}
          className={cls}
        >
          {inner}
        </button>
        {choice.open && (
          <VideoChoiceModal
            onClose={choice.closeChoice}
            videoId={card.videoId}
            title={card.title}
            youtubeUrl={`https://www.youtube.com/watch?v=${card.videoId}`}
            vertical={card.vertical}
          />
        )}
      </>
    );
  }
  if (card.externalHref) {
    return (
      <a
        href={card.externalHref}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
      >
        {inner}
      </a>
    );
  }
  return (
    <Link href={card.href ?? "/"} className={cls}>
      {inner}
    </Link>
  );
}

export default function TvHubShelves({
  shelves,
}: {
  shelves: { heading: string; cards: TvCard[] }[];
}) {
  return (
    <>
      {shelves.map((shelf) => (
        <section key={shelf.heading} className="mt-12">
          <h2 className="font-display text-3xl text-cream-100 sm:text-4xl">
            {shelf.heading}
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shelf.cards.map((c) => (
              <TvCardItem key={c.title} card={c} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
