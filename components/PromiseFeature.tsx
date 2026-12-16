"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { beatWatch } from "@/lib/heartbeat";
import { setVideoOpen } from "@/lib/video-open";
import WatchPlayer from "./WatchPlayer";

/**
 * The Christmas film at the top of the app (Jason, Dec 15, 2026,
 * late: "don't you think we should have the Christmas video up
 * at the top of the app").
 *
 * The Promise — Isaiah 9:6, the first Christmas at the Farm film
 * to publish (YouTube Short WCWv1YzgdLA) — stands featured
 * directly under the hero, before the Earth map, for the
 * Christmas season: the season's newest film meets the visitor
 * first, the way the welcome film leads the river below. It
 * stands ALONGSIDE the Christmas section's grid further down
 * (components/ChristmasShortsGrid.tsx keeps its tile there);
 * this is a featured placement, not a move.
 *
 * The shape is the app's own video idiom (components/VideoEmbed
 * .tsx), turned portrait for a Short: a click-to-play facade
 * carrying the film's real treated thumbnail — YouTube's own
 * maxres frame, whose pillarboxed sides the 9:16 frame's
 * object-cover crops away, leaving the treated portrait whole —
 * the one gold play mark at the top right, the TruVINE chip at
 * the top left, and the film's name along the bottom. The tap
 * plays HERE, in this frame, through WatchPlayer (the watch
 * counts on the tap, Jason's Oct 31, 2026 ruling), in a centred
 * 9:16 player — never a landscape box with a portrait film lost
 * inside it. Nothing loads from YouTube until the tap: the
 * facade is one still image, so the top of the page stays light.
 *
 * The player is the IFrame-API WatchPlayer rather than a
 * youtube-nocookie iframe for the house reason: the watch heart
 * must hear the film actually play (Oct 29, 2026), and a plain
 * iframe keeps that to itself — the same trade WelcomeFilm and
 * VideoEmbed already make. While the film plays, the video-open
 * signal rests the rest of the page exactly as it does for
 * every in-app player.
 *
 * Under the player, the film's own chapter door — Isaiah 9 in
 * the reader, the same door the Christmas section keeps for
 * this film — so the watching hands the reader the Word, as
 * every film here is meant to.
 */

const VIDEO_ID = "WCWv1YzgdLA";
const FILM_TITLE = "The Promise | Isaiah 9:6 — Christmas at the Farm";
const CHAPTER_HREF = "/book/isaiah/8";

export default function PromiseFeature() {
  const [playing, setPlaying] = useState(false);
  const [thumbSrc, setThumbSrc] = useState(
    `https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`
  );
  const playerRef = useRef<HTMLDivElement>(null);

  const startPlaying = useCallback(() => {
    // The watch counts from this tap (Jason, Oct 31, 2026).
    beatWatch(VIDEO_ID);
    setPlaying(true);
  }, []);

  // When playback starts in place, land focus on the player so a
  // keyboard reader arrives where the film now lives.
  useEffect(() => {
    if (playing) playerRef.current?.focus();
  }, [playing]);

  // While the film plays here, the rest of the page rests — the
  // video-open signal, held for exactly as long as the player
  // stands in the facade's place.
  useEffect(() => {
    if (!playing) return;
    setVideoOpen(true);
    return () => setVideoOpen(false);
  }, [playing]);

  return (
    <div>
      <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
        Christmas at the Farm
      </p>
      <h2 className="mt-2 text-center font-display text-2xl text-cream-50 sm:text-3xl">
        The Promise
      </h2>
      <p className="mx-auto mt-2 max-w-md text-center font-scripture text-base italic text-cream-100/90">
        &ldquo;For unto us a child is born, unto us a son is
        given&hellip;&rdquo; — Isaiah 9:6
      </p>

      <div className="mx-auto mt-5 w-full max-w-[300px] sm:max-w-[324px]">
        <div className="rounded-2xl bg-gradient-to-br from-gold-500/50 via-gold-500/10 to-transparent p-px shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
          <div className="overflow-hidden rounded-[15px] bg-vineyard-950">
            <div
              ref={playerRef}
              tabIndex={-1}
              className="relative aspect-[9/16] w-full"
            >
              {playing ? (
                // WatchPlayer, not a plain iframe, so the watch
                // can be counted — the video-watch heart fires
                // from its PLAYING state.
                <WatchPlayer videoId={VIDEO_ID} title={FILM_TITLE} />
              ) : (
                <button
                  type="button"
                  onClick={startPlaying}
                  aria-label={`Watch here in the app: ${FILM_TITLE}`}
                  className="group absolute inset-0 h-full w-full cursor-pointer"
                >
                  <img
                    src={thumbSrc}
                    onError={() =>
                      setThumbSrc(
                        `https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`
                      )
                    }
                    alt=""
                    loading="lazy"
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-vineyard-950/85 via-vineyard-950/10 to-vineyard-950/20" />
                  <span className="absolute left-3 top-3 rounded-full bg-vineyard-950/80 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-gold-300 backdrop-blur">
                    TruVINE
                  </span>
                  {/* The one play mark (Jason, Nov 2, 2026): the
                      gold glowing circle at the thumbnail's top
                      right — the same mark every video surface in
                      the app wears, meaning "you can play it
                      HERE, inside the app." */}
                  <span
                    aria-hidden="true"
                    className="watch-bubble-glow absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-full border border-gold-400/70 bg-vineyard-900 shadow-lg transition-transform duration-300 group-hover:scale-110"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-[22px] w-[22px] ml-0.5"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path
                        d="M8 5.5v13l11-6.5-11-6.5z"
                        fill="var(--color-gold-400)"
                      />
                    </svg>
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-4 text-left">
                    <span className="block font-display text-lg text-cream-50 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                      The Promise
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-sage-200">
                      Isaiah 9:6 · Christmas at the Farm
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-sage-300">
        Watch the promise kept — then{" "}
        <Link
          href={CHAPTER_HREF}
          className="font-medium text-gold-300 underline decoration-gold-300/40 underline-offset-4 transition-colors hover:text-gold-200"
        >
          read Isaiah 9 →
        </Link>
      </p>
    </div>
  );
}
