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
  /** Treated thumbnail art; defaults to the video's seated
   *  YouTube thumbnail (shelf crop for Shorts, maxres wide). */
  thumb?: string;
  thumbAlt?: string;
  /** Extra crop for art with baked-in bars (e.g. Genesis cover). */
  thumbClassName?: string;
};

function TvCardItem({ card }: { card: TvCard }) {
  const choice = useVideoChoice();
  const thumb =
    card.thumb ??
    (card.videoId
      ? `https://i.ytimg.com/vi/${card.videoId}/${card.vertical ? "oar2" : "maxresdefault"}.jpg`
      : undefined);
  const inner = (
    <>
      {/* Uniform 16:9 media on every card (Netflix rows): portrait
          Short art center-crops into the same landscape frame as
          widescreen films, so no row mixes card heights. */}
      <span className="block aspect-video w-full shrink-0 overflow-hidden bg-vineyard-950">
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb}
            alt={card.thumbAlt ?? `${card.title} — film thumbnail`}
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget;
              if (card.videoId && !img.src.endsWith("hqdefault.jpg")) {
                img.src = `https://i.ytimg.com/vi/${card.videoId}/hqdefault.jpg`;
              }
            }}
            className={`block h-full w-full object-cover object-center ${card.thumbClassName ?? ""}`}
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-vineyard-800 via-vineyard-900 to-vineyard-950 text-6xl"
          >
            {card.videoId || card.externalHref ? "▶" : "📖"}
          </span>
        )}
      </span>
      <span className="block flex-1 p-6">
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
      </span>
    </>
  );
  const cls =
    "flex h-full min-h-32 w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-gold-500/25 bg-vineyard-900/80 text-left transition duration-150 hover:scale-[1.03] hover:border-gold-300 focus-visible:scale-[1.03] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300";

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


function TvHero({ card }: { card: TvCard }) {
  const choice = useVideoChoice();
  const thumb =
    card.thumb ??
    (card.videoId
      ? `https://i.ytimg.com/vi/${card.videoId}/maxresdefault.jpg`
      : undefined);
  return (
    <section className="relative mt-8 overflow-hidden rounded-3xl border border-gold-500/30 bg-vineyard-950">
      {thumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumb}
          alt={card.thumbAlt ?? `${card.title} — featured film`}
          className="aspect-video max-h-[70vh] w-full object-cover object-top"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/25" />
      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold-300">
          Featured film
        </p>
        <h2 className="mt-2 max-w-3xl font-display text-4xl leading-tight text-cream-100 sm:text-6xl">
          {card.title}
        </h2>
        <p className="mt-2 text-lg text-sage-200">{card.note}</p>
        {card.videoId && (
          <button
            type="button"
            onClick={choice.openChoice}
            aria-haspopup="dialog"
            aria-label={`Play here in the app — ${card.title}`}
            className="mt-5 cursor-pointer rounded-full bg-gold-400 px-8 py-4 text-xl font-bold text-vineyard-950 transition hover:scale-105 focus-visible:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cream-100"
          >
            ▶ Play
          </button>
        )}
      </div>
      {choice.open && card.videoId && (
        <VideoChoiceModal
          onClose={choice.closeChoice}
          videoId={card.videoId}
          title={card.title}
          youtubeUrl={`https://www.youtube.com/watch?v=${card.videoId}`}
          vertical={card.vertical}
        />
      )}
    </section>
  );
}

export default function TvHubShelves({
  shelves,
  hero,
}: {
  shelves: { heading: string; cards: TvCard[] }[];
  hero?: TvCard;
}) {
  return (
    <>
      {hero && <TvHero card={hero} />}
      {shelves.map((shelf) => (
        <section key={shelf.heading} className="mt-12">
          <h2 className="font-display text-3xl text-cream-100 sm:text-4xl">
            {shelf.heading}
          </h2>
          {/* Edge peek is intentional: the next poster fades at the
              row edge, Netflix-style, inviting the remote right. */}
          <div className="-mx-4 mt-5 flex snap-x items-stretch gap-4 overflow-x-auto px-4 pb-4 [mask-image:linear-gradient(to_right,black_0,black_calc(100%-3.5rem),transparent_100%)] sm:-mx-6 sm:px-6">
            {shelf.cards.map((c) => (
              <div
                key={c.title}
                className="w-56 shrink-0 snap-start sm:w-72 lg:w-80"
              >
                <TvCardItem card={c} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
