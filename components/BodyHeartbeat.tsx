"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import heartbeat from "@/data/heartbeat.json";
import worldMap from "@/lib/world-map.json";
import { SeaVideo } from "@/components/SeaDisc";
import MapWreath from "@/components/MapWreath";
import { SeaStripMedia } from "@/components/SeaMotion";
import {
  SEA_STILL,
  SEA_STRIP_STILL,
  SEA_STRIP_VIDEO,
  SEA_US_STILL,
  SEA_US_VIDEO,
  SEA_VIDEO,
} from "@/lib/sea-assets";
import {
  EMBER_FILL_OPACITY,
  EMBER_STROKE_MAX_OPACITY,
  HUNDREDFOLD_RING,
  KINDLING_FILL,
  KINDLING_FILL_OPACITY,
  KINDLING_RIM,
  PRAYER_CANDLE,
  STILL_KNOCKING_DEEP_GLOW,
  STILL_KNOCKING_GLOW,
  WATCH_HONOR_BLUE,
  WORLD_GLOW_STOPS,
  BIBLE_CROWN,
  bibleCrownPlaces,
  bookHaloOn,
  countryBookHaloOn,
  countryChaptersRecorded,
  countryHundredfoldOn,
  countryStillKnockingDeepOn,
  countryStillKnockingOn,
  countryTwofoldOn,
  emberOpacityForOpens,
  emberStrokeForOpens,
  goldenScrollPlaces,
  hundredfold,
  kindled,
  lightModeForCountry,
  notRecordedLabel,
  stillKnocking,
  subdivisionsOfCountry,
  twofold,
  unrecordedChapters,
  watchHonorPlaces,
  worldGlowOn,
} from "@/lib/heartbeat-display";
import { isVideoOpen } from "@/lib/video-open";

/**
 * "The Body, Reading" — the Bible Heartbeat visualization (v3).
 *
 * The picture: the world as a flat disc (azimuthal equidistant,
 * centered on the North Pole; Natural Earth geometry, public domain,
 * vendored in lib/world-map.json — no tile services, no trackers) —
 * a pure map, carrying no artwork overlay (v3.1.3, see below).
 *
 * A country that carries counts lights up in its own silhouette —
 * its actual shape filled with warm golden light, breathing gently —
 * with a small bright heart at its center; a counted country with no
 * polygon in the vendored geography falls back to a light at its
 * centroid. The map's lights are GEOGRAPHY ONLY (Jason's model,
 * Oct 15): each person's read traces to their location — his reads
 * light Florida, his cousin's light West Virginia. Today's chapter
 * total rides as TEXT in the caption and counters. Every lit
 * country is also named in plain text (the day's chips in the list
 * below and/or the "Neighbors near and far" garland), so the picture
 * never carries the meaning alone.
 *
 * The numbers come from the live counters (GET /api/heartbeat, fed by
 * the private Blob store) refreshed about every minute, and fall back
 * to the checked-in daily snapshot (data/heartbeat.json, the permanent
 * record kept by scripts/heartbeat-rollup.mjs) whenever the live count
 * is unreachable. Live country rows are today's, counted from this
 * app's own reading only; snapshot rows cover their labeled window and
 * come from this app's own Web Analytics geography. Sources never mix,
 * and another property's audience is never plotted here.
 *
 * v3.1: within a counted country, today's SUBDIVISION silhouettes
 * (geometry in lib/world-map.json `subdivisions`, keyed generically
 * by full ISO 3166-2 code — "US-FL" style) light with a warmer golden
 * treatment, layered over the national fill. v3.1 vendors the USA
 * (50 states + DC); the keying is generic so the worldwide admin-1
 * pass (v3.2) needs no schema change. Subdivision counts are
 * aggregates only, taken from the connection's region signal the
 * same anonymous way countries are. See HEARTBEAT.md.
 *
 * Display rule (Jason, Oct 15): a light appears ONLY where it means
 * something, and it means a PLACE — country fills and hearts, and
 * subdivision fills within them. There are no decorative dots and
 * no data-fruit anywhere on the disc.
 *
 * v3.1.1: FINEST GEOGRAPHY WINS THE LIGHT (Jason, Oct 15). When a
 * country has recorded subdivisions in the shown set, the country
 * fill steps back to a faint ember — no glow layer, no breathing,
 * no country heart — and its subdivisions carry the full light,
 * hearts included. The country's remaining chapters (counted in its
 * totals, but with no subdivision recorded) are named honestly in
 * the list — "United States — state not recorded" — never spread
 * over the whole nation as if the whole nation had read. A country
 * with no recorded subdivisions is unchanged from v3. The decision
 * logic lives in lib/heartbeat-display.ts; see HEARTBEAT.md.
 *
 * v3.1.3: THE VINE OVERLAY IS GONE (Jason's condition — "if they
 * stay they should look like what they are" — with the call left to
 * Judah, one redesign attempt under a hard gate). The redesign —
 * tapered filled ribbon branches, a gnarled root stem, forks,
 * curling tendrils, muted bark brown behind the lights — was
 * rendered against the production data (US ember + Florida lit)
 * and inspected: it read as blades / a pinwheel, not unmistakably
 * as a grapevine. With any honest doubt the gate's answer was
 * deletion, so the disc is now a pure map. The same build restores
 * the light markers in the side lists (the design Jason confirmed
 * at 4:31pm): every lit country row and lit subdivision row opens
 * with a small breathing gold dot (aria-hidden — the text carries
 * the meaning), pulsing on the silhouettes' own .hb-glow timing;
 * the "state not recorded" row gets no dot, having no light.
 *
 * TEST VIEW (/heartbeat-test): the optional `fixture` prop injects
 * a make-believe live payload so any single place can be previewed
 * through this exact render path. Fixture mode never fetches,
 * never polls, and never writes — see BodyHeartbeatProps and
 * HEARTBEAT.md's test-view section. Without a fixture (the
 * homepage), nothing about this component's behavior changes.
 *
 * DAY BROWSING (Oct 24, 2026, Jason's word — "they just click on
 * the previous day and it shows that map, without crowding it too
 * much"): while the live record is flowing, one slim row of
 * controls under the map's caption steps the shown set back
 * through the record a day at a time, rendering each past day from
 * the payload's own history — same silhouettes, same ember rule,
 * same honest naming, that day's counts only. Today is the default
 * and is unchanged; a day with no recorded reading stands at rest
 * at zero, never wearing another day's lights. Sources still never
 * mix: browsing reads the live history only, never the snapshot.
 * The day list below the map follows the shown day while browsing
 * (Jason, later that morning): under its own dated heading —
 * "Friday, October 23, 2026 on the Vine" — it names that day's
 * places with that day's counts; the lifetime tiles above it never
 * follow, and stepping home restores "Today on the vine" exactly.
 *
 * THE BOOK RING (Oct 28, 2026, Jason's ruling; color re-ruled
 * Nov 4, 2026): when a whole book
 * of the Bible is finished in a place, that place wears a soft
 * vine-green ring for the rest of that day — traced around its
 * silhouette, or around its centroid light — then settles back
 * to its ordinary light. No names, no counts, nothing permanent.
 * The finish has been counted in the day's geo record beside
 * read/heard/opens since the same day (the book beat carried no
 * geography before), the payload carries each place's last
 * finish date as `bookFinishedOn`, and the ring shows only while
 * that date is today — at the live default, never while day
 * browsing. The ring is steady: no breathing, no flare; and it
 * always rests on a full light, since a finish is a book read or
 * heard through. The finest geography carries it, as with the
 * light: a subdivision's ring steps its country's own ring back.
 * The decisions live in lib/heartbeat-display.ts; see
 * HEARTBEAT.md, "The ivory ring". (The ring shipped gold that
 * morning; Jason ruled ivory-white the same day, because gold
 * already belongs to the visit lights — a finished book gets
 * its own color. On Nov 4, 2026, watching South Carolina
 * finish a book, Jason re-ruled the color: white did not carry
 * the significance of a finished book, and gold would blur
 * into the hundredfold's gold on a double day — so the ring
 * is now the vine's own green, #94c64a, the green of "VINE"
 * in the TruVINE wordmark: a finished book is fruit on the
 * vine. The mechanism is unchanged; only the color moved.
 * Later the same night Jason refined the ring itself:
 * thinner and brighter — the double stroke slimmed by
 * roughly a third (3.4 → 2.3 over 1.5 → 1.0, the faint pass
 * lifted 0.22 → 0.28 to hold its softness) and the green
 * lifted within the vine family to #aede59, more luminous
 * at phone size, so the feat reads at a glance.)
 *
 * THE HUNDREDFOLD (Oct 30, 2026, Jason's crown — "I never
 * thought I'd have to ask this": named for the good soil of
 * Matthew 13, which bore a hundredfold): when a place's shown
 * day brings a hundred or more chapters read or heard, that
 * place wears a STEADY GOLD RING for the day — gold being the
 * lights' own gold, the chapter light's crown, and red stays
 * kindling's alone. The ring nests OUTSIDE the ivory ring when
 * a place has earned both: ivory on the border for the book
 * finished, gold beyond it for the hundred chapters. The
 * decision is hundredfold() in lib/heartbeat-display.ts, read
 * off the SHOWN day's own rows, so a past day browsed in the
 * record (or opened by its ?day= link) wears the ring it
 * earned that day — unlike the ivory ring, a today-only sign.
 * The finest geography carries it, as with the light and the
 * ivory ring: a subdivision's ring steps its country's back.
 * Only chapters count toward it — never a watch, never an
 * open. Florida is its first wearer: 101 chapters on the very
 * night it was crowned, a book finished there the same day, so
 * the first gold ring stands nested outside an ivory one.
 *
 * STILL KNOCKING (Oct 30, 2026, later the same night —
 * Jason: "I think 100 visits should get you something too",
 * and the name is his crown from Luke 11, the friend at
 * midnight who would not stop knocking): when a place's
 * shown day brings a hundred or more VISITS, that place's
 * light wears a SOFT PURPLE GLOW — a steady halo around the
 * light, not a ring: rings belong to the Word's feats
 * (ivory for a book, gold for a hundred chapters), and
 * visits are the seeking family, so they live in the glow.
 * The purple is a royal purple (#a855f7), a hue the map
 * spends nowhere else. Any chapter state qualifies — a
 * kindled place at a hundred visits wears its red ember
 * inside the purple glow; a hundredfold place wears its
 * gold ring inside it too. The decision is stillKnocking()
 * in lib/heartbeat-display.ts, read off the SHOWN day's own
 * rows, so a past day browsed in the record (or opened by
 * its ?day= link) wears the glow it earned that day. STATE
 * BY STATE (Jason's correction, the same night): a divided
 * country never wears it on summed visits — its states
 * wear their own, or none; only a country with no
 * subdivisions in the record glows as a country. One
 * unsaid exception, ruled later that night: at a THOUSAND
 * summed visits a divided country wears a DEEP purple
 * glow (#7e22ce, countryStillKnockingDeepOn) — rendered,
 * never written: no legend, title, aria, chip, or caption
 * names it. (Re-ruled Nov 4, 2026: the deep tier's
 * threshold fell to TWO HUNDRED summed visits and its
 * glow moved to the country's outside; and a second
 * unsaid tier stands above it — at a thousand visits
 * across the whole world, the disc itself wears a soft
 * outer glow at its edge, worldGlowOn(). Both live in
 * the lib's notes and HEARTBEAT.md; nothing public
 * names either.)
 *
 * THE PRAYER LIGHT (Nov 2, 2026, Jason's crown — "wish we
 * could put a praying for you light on the map to show
 * Bacong Church in the Philippines that we're rooting for
 * them to open the app and read the word with us"): the
 * Philippines wears a warm, candle-like light though it
 * has recorded no activity at all — the map's first mark
 * that is NOT a count, and the legend says so in plain
 * words. It is a standing sign, decided from the same
 * record the map already consumes (no new data): the
 * moment the Philippines records chapter activity anywhere
 * in that record, the candle gives way for good; on the
 * FIRST day of that activity it is replaced for that day
 * by a wide, radiant answered mark ("that one would be
 * big" — Jason), and from the next day the Philippines
 * wears the ordinary marks like any neighbor. Both signs
 * belong to the live default, never to day browsing. See
 * the decision block below (prayerLightOn /
 * prayerAnsweredToday). (Dec 1, 2026: the wide mark is
 * retired — the answered day now wears the small ring at
 * home and speaks in the line at the map's head; see
 * AnsweredHomeMark.)
 *
 * THE PRAYER HANDS, WIDENED (Nov 5, 2026, Jason's word —
 * "see where are the places that most are in need of
 * prayer and put some prayer hands for those places to
 * open the app"): the candle's family grows to every
 * place the record shows KNOCKING — the app opened
 * there, never a chapter read or heard. Those places
 * wear a small pair of praying hands at their heart
 * (PrayerHandsMark): an invitation, never a ranking —
 * no place is named neediest — and the hands ask the
 * map's own visitors to pray, and to open the Word for
 * their neighbors. Subdivisions wear their own hands; a
 * divided country never sums its divisions into one.
 * And the candle's grammar generalizes with them
 * (Jason, the same night): on the FIRST day a prayed-
 * for place records chapter activity it wears the
 * RAISED answered sun for that day — raised, so the
 * day's other lights stay visible beneath it — and
 * from the next day, the ordinary marks alone.
 * (Dec 1, 2026: the raised sun is retired with the lift;
 * the answered day now wears the small ring at home and
 * is named in the line at the map's head.)
 *
 * THE CHOSEN PLACE (Nov 5, 2026, Jason's word — "pick
 * one place that's never been even clicked that's
 * going through something in life on the planet to pray
 * for just to see what happens"): Sudan wears the full
 * candle, the Philippines pattern exactly — a place at
 * war, in famine, that has never touched the app at
 * all. It stands until the Word is first opened there;
 * that day Sudan wears the raised sun, and the candle
 * is done. (CHOSEN_PRAYER_CODE in the decision block.)
 * (Dec 1, 2026: Sudan's answered day will wear the small
 * ring and join the line at the map's head, like every
 * answered place — the raised sun is retired.)
 *
 * THE GOLDEN SCROLL (Nov 3, 2026, Jason's crown — born of a
 * dictation that heard "squirrel" for SCROLL, and kept
 * because the scroll is the right picture: the Word itself,
 * unrolled in celebration): when ONE place finishes TEN or
 * more whole books in a single day, a golden scroll stands
 * ABOVE the disc — outside the legend, at Jason's word, so
 * the legend is never crowded — naming the feat and the
 * place in one line, for that day only, then settling.
 * Rare on purpose: at its crowning, the best single-place
 * day in the record stood at eight books. The decision is
 * goldenScrollPlaces() in lib/heartbeat-display.ts, read
 * off the SHOWN day's own rows (the payload's per-place
 * `books`, counted since Oct 28, 2026), so a past day
 * browsed in the record wears the scroll it earned. The
 * counting honesty is the honor chip's (Oct 31, 2026): a
 * finish increments its country row AND its subdivision
 * row — the scroll announces the most specific places and
 * never announces one finish twice. It is rendered from
 * the existing payload alone: no new counting, no new
 * tracking, aggregate only, like every mark on this map.
 *
 * THE WATCH HONOR (Nov 4, 2026, Jason's crown — "10 videos
 * in one day — a day honor like the Scroll"): when a place
 * watches TEN or more videos in a single day, a small blue
 * BADGE — a dark play triangle in a blue disc — stands
 * against that place's light for that day: the films' own
 * honor, and the blue inner trace's crown (one watch earns
 * the trace; ten in a day earn the badge). Blue — the video
 * trace's own pale blue, #8fd8ff — because the badge and
 * the video border must read as the same thing; told apart
 * from the trace itself by its shape alone — not a ring
 * (rings are the hundredfold's and the finished book's),
 * not a glow (glows are the seeking family's). (It shipped
 * gold its first hour; Jason re-ruled the color the same
 * night.)
 * It is decided by watchHonorPlaces() in
 * lib/heartbeat-display.ts, read off the SHOWN day's own
 * rows, so a past day browsed in the record wears the
 * badge it earned. The counting honesty is the scroll's:
 * a watch increments its country row AND its subdivision
 * row, so the badge stands on the most specific places
 * and never announces one watch twice. It is a steady
 * mark — no breathing — and it changes no light: watches
 * never enter a place's total, and a watches-only place
 * at ten still rests as its ember, wearing the badge
 * against it. Crowned the night West Virginia became the
 * first place outside Florida to watch a video here, with
 * Florida at nine watches for the day — so at its crowning
 * the badge stands nowhere yet, waiting for its first
 * wearer. See HEARTBEAT.md, "The watch honor".
 */

interface HbTotals {
  chaptersRead: number;
  chaptersHeard: number;
  listensCompleted: number;
  booksFinished: number;
  /** Whole Bibles completed (Dec 20, 2026) — additive in the
   *  payload; the tiles never show it (the milestones page
   *  carries the lifetime line), and it is never folded into
   *  read/heard. The map's crown reads the per-place record,
   *  not this total. */
  biblesFinished?: number;
  /** App opens (Oct 27, 2026) — additive in the payload; the
   *  tiles never show it and it is never folded into read/heard. */
  opens?: number;
  /** Video watches (Oct 29, 2026) — additive in the payload; the
   *  tiles never show it (Jason's ruling: no count words, no
   *  clutter) and it is never folded into read/heard. The map's
   *  blue inner traces read the per-place rows, not this total. */
  videosWatched?: number;
}

interface HbCountryRow {
  code: string;
  name: string;
  read: number;
  heard: number;
  total: number;
  /** Opens recorded for this place today (Oct 27, 2026). A row
   *  with opens but no chapters rests on the map as an ember. */
  opens: number;
  /** Video watches recorded for this place in the shown day
   *  (Oct 29, 2026). A row with watches wears a blue inner trace inside
   *  the map; watches never enter `total`, so a watch is never
   *  chapter activity anywhere. Snapshot rows predate the
   *  field and carry 0. */
  watches: number;
  /** The place's last book-finish date (Oct 28, 2026), or null —
   *  live rows carry it from the payload; the snapshot's rows
   *  predate it and leave it undefined. The ivory ring reads it. */
  bookFinishedOn?: string | null;
  /** Whole books finished in this place in the shown day
   *  (Oct 31, 2026) — the honor chip counts them ("· 2 books
   *  finished") instead of only naming the honor. */
  books?: number;
  /** The place's last whole-Bible completion date (Dec 20,
   *  2026), or null — live rows carry it from the payload; the
   *  snapshot's rows predate it and leave it undefined. */
  bibleFinishedOn?: string | null;
  /** Whole Bibles completed in this place in the shown day
   *  (Dec 20, 2026) — summed over the record by the crown's
   *  all-time decision (bibleCrownPlaces). */
  bibles?: number;
}

interface HbSnapshotCountry {
  /** ISO 3166-1 alpha-2 — required for a silhouette; the list needs only a name. */
  code?: string;
  name: string;
  read?: number;
  heard?: number;
  /** Legacy v1 field, treated as `read`. */
  chaptersRead?: number;
}

interface HbRecent {
  book: string;
  chapter: number;
  kind: "read" | "heard" | "book";
  date: string;
}

interface HeartbeatData {
  since: string;
  updatedThrough: string;
  totals: HbTotals;
  library: { books: number; audioChapters: number };
  today: {
    date: string;
    chaptersRead: number;
    chaptersHeard: number;
    booksFinished?: number;
  };
  countries: HbSnapshotCountry[];
  countriesSource?: string;
  /** Window the snapshot country rows cover, e.g. "this week". */
  countriesWindow?: string;
  recent: HbRecent[];
}

interface LiveCountRow {
  code: string;
  read: number;
  heard: number;
  total: number;
  /** Opens (Oct 27, 2026) — present in live payloads since the
   *  open beat shipped; older payloads and fixtures omit it. */
  opens?: number;
  /** Video watches (Oct 29, 2026) — present in live payloads
   *  since the watch beat shipped; older payloads and fixtures
   *  omit it, and no heart is worn. */
  watches?: number;
  /** The place's last book-finish date (Oct 28, 2026) — present
   *  in live payloads since the ivory ring shipped; older
   *  payloads and fixtures omit it, and no ring is worn. */
  bookFinishedOn?: string | null;
  /** Whole books finished in this place in the shown day
   *  (Oct 31, 2026) — the count the honor chip speaks; present
   *  in live payloads since the books fix shipped. */
  books?: number;
  /** The place's last whole-Bible completion date (Dec 20,
   *  2026) — present in live payloads since the bible beat
   *  shipped; older payloads and fixtures omit it. */
  bibleFinishedOn?: string | null;
  /** Whole Bibles completed in this place in the shown day
   *  (Dec 20, 2026) — present in live payloads since the bible
   *  beat shipped; older payloads and fixtures omit it. */
  bibles?: number;
}

/** One live subdivision row from GET /api/heartbeat (v3.1) — `code`
 *  is the full ISO 3166-2 code ("US-FL"); country/region are its
 *  parts; `name` is the display name resolved server-side. */
interface LiveSubdivisionRow extends LiveCountRow {
  country: string;
  region: string;
  name: string;
}

/** One day of the live day-by-day record (Oct 21, 2026): the day's
 *  counts plus the place rows that lit that day, in the same shapes
 *  as today's rows. Feeds "The Vine Is Growing" below the map. */
interface LiveDay {
  date: string;
  chaptersRead: number;
  chaptersHeard: number;
  listensMarked?: number;
  opens?: number;
  videosWatched?: number;
  booksFinished?: number;
  biblesFinished?: number;
  countries: LiveCountRow[];
  subdivisions?: LiveSubdivisionRow[];
}

export interface LiveData {
  live: boolean;
  asOf: string | null;
  since: string;
  totals: HbTotals;
  today: {
    date: string;
    chaptersRead: number;
    chaptersHeard: number;
    opens?: number;
    booksFinished?: number;
    biblesFinished?: number;
  };
  countries: LiveCountRow[];
  /** Today's subdivision rows (v3.1), keyed by ISO 3166-2 code. */
  subdivisions?: LiveSubdivisionRow[];
  /** The day-by-day record, ascending by date (Oct 21, 2026). */
  history?: LiveDay[];
}

export interface BodyHeartbeatProps {
  /**
   * TEST ONLY — an injected, make-believe live payload, used by
   * /heartbeat-test to preview how a single place would light the
   * disc. When a fixture is supplied the component renders it
   * through the exact production path below and NEVER fetches
   * /api/heartbeat (no GET, no POST, no polling) — the live
   * counters are neither read nor written by the test view. The
   * homepage passes no fixture and is unchanged. See HEARTBEAT.md.
   */
  fixture?: LiveData;
}

interface WorldCountry {
  name: string;
  path: string;
  cx: number;
  cy: number;
}

/** (RETIRED Nov 5, 2026, late — the panel-seat detour.) For
 *  one evening the disc seated its US states from the
 *  closer-look panel's rotated frame, at Jason's "make the
 *  bottom exactly like the top" — first as a rotation
 *  composed with its own inverse (an identity: nothing
 *  moved), then as the panel rotation itself. The check
 *  that followed found the panel's OWN prayer hands were
 *  double-rotated (see PrayerHandsMarkPanel): the panel's
 *  seats were never true to copy. With the panel fixed,
 *  Jason ruled the honest end — TRUE STATES ON BOTH MAPS:
 *  every state heart is the vendored geographic heart
 *  again, and the panel seats its marks by its one
 *  rotation, like every other mark it carries. The helper
 *  that computed seats is gone; nothing computes a seat
 *  anymore. */

interface WorldCentroid {
  name: string;
  cx: number;
  cy: number;
}


/** THE LIFTED HEADS — RETIRED (Dec 1, 2026, Jason's settled
 *  ruling, the same day the lift was built and twice re-scoped):
 *  for one day a lit place's heart could float up over the
 *  nearest ocean on a thin stem — first every place's head,
 *  then the answered places' alone. Jason, looking at the
 *  result, ruled the whole family down: the lifted marks
 *  "cover all the rest of the map for readability." There is
 *  no lift anymore, for any place, answered or not: every
 *  place's light rests at its true home, and the answered
 *  day's testimony is carried in words at the map's head
 *  instead (see answeredNames in the component and
 *  AnsweredHomeMark below). The vendored seat table
 *  (lib/map-head-lift.json) stays in the repo as the record
 *  of the experiment; nothing reads it. */

const hb = heartbeat as HeartbeatData;
const world = worldMap as {
  viewBox: string;
  land: string;
  countries: Record<string, WorldCountry>;
  extraCentroids?: Record<string, WorldCentroid>;
  /** Admin-1 geometry keyed by full ISO 3166-2 code ("US-FL"). */
  subdivisions?: Record<string, WorldCountry>;
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map((n) => parseInt(n, 10));
  if (!y || !m || !d) return iso;
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

const fmt = (n: number) => n.toLocaleString("en-US");

/** "updated moments ago" / "updated 4 minutes ago" — the age of the
 *  latest counted beat, in plain words. */
function asOfWords(iso: string | null): string {
  if (!iso) return "";
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return "";
  const secs = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (secs < 90) return "moments ago";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;
  const days = Math.round(hrs / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

const regionNames =
  typeof Intl !== "undefined" && "DisplayNames" in Intl
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

function regionName(code: string): string {
  try {
    return regionNames?.of(code) || code;
  } catch {
    return code;
  }
}

/* (There is deliberately NO fruit/dot position table anymore: the
 * fruit-lights layer was removed entirely at Jason's word, Oct 15 —
 * the map's lights are geography only, so nothing here positions a
 * data dot on the map.) */

/** Gentle log-ish radius for a centroid light, capped — a big country
 *  of readers glows wider, never louder than the vine itself. */
function lightRadius(total: number): number {
  return Math.min(13, 4.5 + 2.6 * Math.log10(1 + total));
}

/** Silhouette warmth, scaled gently (log) by count and capped — depth
 *  without glare; the parchment underneath is 0.13 for comparison. */
function silhouetteFill(total: number): number {
  return Math.min(0.62, 0.3 + 0.11 * Math.log10(1 + total));
}
function silhouetteGlow(total: number): number {
  return Math.min(0.3, 0.14 + 0.055 * Math.log10(1 + total));
}

/** Subdivision silhouettes sit a touch brighter than their country's
 *  fill so the two layers read as one nation, kindled closer in —
 *  never a second, competing map. */
function subdivisionFill(total: number): number {
  return Math.min(0.55, 0.26 + 0.12 * Math.log10(1 + total));
}
function subdivisionGlow(total: number): number {
  return Math.min(0.26, 0.12 + 0.05 * Math.log10(1 + total));
}

/** The whole map group — land, lit silhouettes, embers, hearts —
 *  drawn a tad larger inside its rim (Jason, Oct 27, 2026: the
 *  Earth read a little small on mobile). ONE scale, applied to a
 *  single wrapper around every map layer at once, so each light
 *  stays exactly on its geography; the rim circles and the card
 *  around them are the frame and do not scale. 1.06 puts the
 *  land's farthest reach (r≈456 in viewBox units) at r≈484 —
 *  at Jason's word the same evening the rim itself grew a tad
 *  (hairline ring r=490, disc face r=497) so the ring once again
 *  holds the whole scaled world with a small breathing margin.
 *  Nov 1, 2026 (Jason again: the map still read a little small
 *  on his phone, and the countries were hard to make out): the
 *  scale steps to 1.09 — the farthest reach lands at r≈497, the
 *  disc face itself, the most growth the sea can hold. The
 *  breathing margin is spent on purpose this time, and because
 *  the one scale still wraps every layer together, no light
 *  moves off its geography and the ratio never distorts.
 *  SECOND SIZE PASS (later Nov 1, 2026 — Jason: "is there any
 *  more room to make that a little bit bigger"): the scale
 *  itself has no more honest room (the rim is spent), so this
 *  growth comes from the LAYOUT around the disc instead: the
 *  section's phone padding narrows (px-4 → px-2), the map
 *  figure and the legend strip bleed 16px toward the card's
 *  edges on phone widths (-mx-4, leaving an 8px frame of card
 *  around the disc), and the column widens a step on larger
 *  screens (max-w-2xl → max-w-3xl, joining the closer-look
 *  panel's width). On a 390px phone the disc renders ~358px
 *  across, up from ~310px — about 15% wider, a third more
 *  area — and not one light moved: the bleed is the figure's
 *  box, the projection and the single scale are untouched. */
const MAP_SCALE = 1.09;

/** THE SEASONAL MAP WREATH (Dec 10, 2026 — Jason's word:
 *  garland around the map, "in place of the ice wall," ❤️ on
 *  the proposal): while this flag stands, a Christmas garland
 *  wreath (components/MapWreath.tsx) rings the disc's rim as a
 *  pure overlay — the map underneath is untouched in every
 *  particular, and January's removal is this one flip: with it
 *  off, the disc renders exactly as it did before the wreath
 *  was built.
 *
 *  THE REAL-PINE WREATH (Dec 15, 2026 — Jason crowned the
 *  full photographic wreath from its preview: "Full wreath —
 *  give the map room for it"): the drawn garland is replaced
 *  by the real-pine photographic ring, and the disc's seat
 *  on the sheet is narrowed (w-[67.26%] → w-[42%], centre
 *  unmoved) so the thicker wreath keeps clear of the sheet's
 *  lettering — the full seat math lives in
 *  components/MapWreath.tsx. The seat width is a plain
 *  layout value: it stands whether or not the flag stands.
 *
 *  THE BREATHING ROOM (Dec 15, 2026, later — Jason, having
 *  seen the wreath live on his phone: "it looks really nice,
 *  it's just that the map needs a little bit more room —
 *  just a few pixels really... widen the inner circle,
 *  pushing out the wreath a little bit so that it's almost
 *  covering the ice wall"): the seat widens one step back
 *  (w-[42%] → w-[43.5%], centre unmoved). The ring is sized
 *  from the disc's box, so it rides outward with the disc —
 *  its inner edge still seated exactly on the face edge, no
 *  land covered — and its dense body now covers the sheet's
 *  ice band, as he asked. The disc gains ~5–6px across on
 *  a phone. The step stops there, not at the range's top:
 *  measured on the sheet itself, a wider seat walks the
 *  ring's needle tips up into the cartouche's subtitle
 *  script. The recomputed clearances stand in
 *  components/MapWreath.tsx.
 *
 *  THE SECOND BREATHING ROOM (Dec 15, 2026, later still —
 *  Jason, on the first adjustment live: "I think we need
 *  to increase that to about 16 pixels"): the seat widens
 *  again (w-[43.5%] → w-[46.3%], centre unmoved) and the
 *  disc reaches ≈ 172 px across on a 390 px phone — the
 *  full ≈ 16 px of room over the 42% seat he asked for.
 *  The ring does NOT grow with it this time: MapWreath
 *  holds the ring's footprint on the sheet where the
 *  43.5% build proved it, so the lettering clearances
 *  stand unchanged and the growth is paid for by the
 *  ring's inner fade washing over the disc's outer ocean
 *  rim — open sea only; no land vertex on the disc
 *  stands beyond r = 456.1 of 497 units. Jason's offered
 *  nudge of the "Word of God Risen" text upward was not
 *  needed. The full math stands in
 *  components/MapWreath.tsx.
 *
 *  THE PADDING (Dec 15, 2026, later still — Jason: the
 *  wreath needs "padding on the top and bottom... so
 *  that the words don't get covered up of the text —
 *  the other padding that's inside I mean — and make
 *  the map fill the rest of the green space that was
 *  created by that padding"; confirmed by his tap
 *  before building): the ring's top and bottom arcs are
 *  drawn in clear of the cartouche and the Revelation
 *  paragraph (a visible band of open sheet at both, no
 *  greenery touching any letter), and the seat widens
 *  into the room (w-[46.3%] → w-[49.9%], centre
 *  unmoved; the disc ≈ 186 px across on a 390 px
 *  phone) with the correction's sea margins held —
 *  ≈ 65 sheet px from rim to the wreath's body, the
 *  farthest coast ≈ 100 sheet px from the needles, no
 *  land covered. The ring's geometry and the sheet
 *  measurements stand in components/MapWreath.tsx.
 *
 *  THE ROUND WREATH (Dec 15, 2026, later still — Jason
 *  named the two faults himself, on his own phone
 *  screenshot of the padded build: "the top and bottom
 *  edges of this wreath are clipped off so it looks
 *  like it got cut off with scissors, and the inner
 *  ring between the actual map and the wreath is still
 *  green — fill that with the map"): the pole cap is
 *  retired — the ring is round on every ray, sized and
 *  seated to FIT the panel space between the cartouche
 *  and the paragraph instead of being flattened into
 *  it — and the seat widens once more (w-[49.9%] →
 *  w-[51.5%], centre unmoved) until the disc's rim
 *  meets the wreath's inner edge all the way around:
 *  no sheet shows between the map and the greenery,
 *  the ocean runs right up to the pine, and the
 *  greenery's body still starts ≈ 28 sheet px beyond
 *  the farthest coast, so no land is covered. The
 *  ring's geometry and the sheet measurements stand
 *  in components/MapWreath.tsx. */
const SEASONAL_MAP_WREATH = true;

/** A CLOSER LOOK (Oct 29, 2026, Jason's crown — built first as a
 *  picture, prototype v2, and crowned from it the same night): the
 *  United States drawn larger and turned HORIZONTAL in its own
 *  panel under the disc, because on the disc's pole-centered
 *  turning the states run in a tall wedge and the southeast —
 *  where most of the lights are — crowds too small to read. The
 *  panel is a plain cartographic inset, the way printed maps set
 *  Alaska and Hawaii apart: the disc itself stays true, and the
 *  panel's caption says why it exists — the one place recorded
 *  state by state. NO flag, NO red/white/blue, no patriotic
 *  dressing of any kind (Jason's hard rule: "I don't want to look
 *  like a Christian nationalist at all, because that's not it at
 *  all what I'm doing") — the family colors only: sea, gold,
 *  cream, screen blue.
 *
 *  THE GEOMETRY: the panel draws the vendored subdivision paths
 *  themselves (the very shapes the disc lights), inside one
 *  rotated group — rotation ONLY, never a mirror: rotate(263.24°
 *  about the US centroid (342.6, 477.2)), the angle the prototype
 *  verified. Alaska and Hawaii are not in the panel: under this
 *  rotation they land far outside the horizontal cluster (Alaska
 *  ~120 units north of it, Hawaii ~120 west), exactly as the
 *  crowned prototype showed the mainland alone. The shapes drawn
 *  are the 48 mainland states + DC (49 shapes). The rotated
 *  cluster's bounds were computed from the path vertices (the
 *  paths are pure M/L/Z, so the vertex bounds are exact):
 *  x 274.2–417.1, y 433.3–518.9. The viewBox below is those
 *  bounds with a ~7-unit margin. Orientation verified by the
 *  rotated named centroids, normalized in the cluster: California
 *  x 0.07 (far west) · Washington (0.13, 0.08) top-left · Texas
 *  (0.44, 0.80) bottom-center · Florida (0.81, 0.86) bottom-right
 *  · Maine (0.97, 0.11) top-right · Georgia directly above
 *  Florida. */
const US_PANEL_VIEWBOX = "267 426 157 100";
const US_PANEL_TRANSFORM = "rotate(263.24 342.6 477.2)";
const US_PANEL_STATES: { code: string; geo: WorldCountry }[] = Object.entries(
  world.subdivisions ?? {}
)
  .filter(
    ([code]) => code.startsWith("US-") && code !== "US-AK" && code !== "US-HI"
  )
  .map(([code, geo]) => ({ code, geo }))
  .sort((a, b) => a.code.localeCompare(b.code));

interface MapCountry extends HbCountryRow {
  geo: WorldCountry | null;
  centroid: { cx: number; cy: number } | null;
}

/** THE VIDEO-WATCH MARK (Oct 29, 2026; final shape is Jason's
 *  own design, crowned the same night). The mark went heart →
 *  gold play pin → this, each step corrected by Jason's eye:
 *  beside-the-place marks are either too big or unattributable.
 *  Jason's fix: trace the place ITSELF — an inner outline in
 *  pale screen blue (#8fd8ff, the light a video screen casts, a
 *  color the map spends nowhere else) drawn just INSIDE the
 *  place's own border. It cannot point at the wrong place, and
 *  it scales with the place: a state wears a state-sized trace,
 *  a country a country-sized one. Drawn by clipping a wide
 *  stroke to the silhouette, so only the stroke's inner half
 *  shows — a band hugging the inside of the border. It is the
 *  ivory ring's sibling: the ring traces OUTSIDE for a book
 *  finished; this trace runs INSIDE for a video watched; a
 *  place that earned both wears them nested. STEADY — no
 *  .hb-glow, no breathing — a kept sign for the day. A place
 *  with no silhouette (centroid light only) wears a blue ring
 *  around its light instead. */
function WatchTraceMark({
  idKey,
  d,
  cx,
  cy,
  fallbackR,
  label,
}: {
  idKey: string;
  d?: string;
  cx?: number;
  cy?: number;
  fallbackR?: number;
  label: string;
}) {
  if (!d) {
    if (cx === undefined || cy === undefined) return null;
    return (
      <g>
        <title>{label}</title>
        <circle
          cx={cx}
          cy={cy}
          r={fallbackR ?? 10}
          fill="none"
          stroke="#8fd8ff"
          strokeWidth="1.6"
          strokeOpacity="0.95"
        />
      </g>
    );
  }
  const clipId = `watchtrace-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
  return (
    <g>
      <title>{label}</title>
      <clipPath id={clipId}>
        <path d={d} />
      </clipPath>
      {/* A depth seam under the trace (Nov 1, 2026, the
          lighter-sea pass): the pale screen blue lost the
          most ground of any mark when the sea lifted to a
          true ocean blue — measured over pale land at the
          disc's bright heart, its separation fell from
          ~40 to ~24 (still clear, but the thinnest margin
          on the map). So the trace gains a soft seam of
          deep ocean (#12405f, darker than the new rim) at
          low opacity beneath its own two passes — the mark
          itself is untouched (same pale blue, same widths,
          same clip); the seam only shows where the line
          crosses pale ground, and over gold it is nearly
          invisible. Depth, not a redesign. */}
      <path
        d={d}
        fill="none"
        stroke="#12405f"
        strokeWidth="8"
        strokeOpacity="0.30"
        clipPath={`url(#${clipId})`}
      />
      <path
        d={d}
        fill="none"
        stroke="#8fd8ff"
        strokeWidth="6"
        strokeOpacity="0.40"
        clipPath={`url(#${clipId})`}
      />
      <path
        d={d}
        fill="none"
        stroke="#8fd8ff"
        strokeWidth="3"
        strokeOpacity="0.95"
        clipPath={`url(#${clipId})`}
      />
    </g>
  );
}

/** THE WATCH HONOR BADGE (Nov 4, 2026) — a small blue disc
 *  bearing a dark play triangle, pinned against a place's
 *  light at the shoulder of its heart (up and to the right
 *  of the center, the way the old watch heart stood offset
 *  from its centroid) for a place whose shown day brought
 *  ten or more video watches (the decision is
 *  watchHonorPlaces() in lib/heartbeat-display.ts). Blue —
 *  WATCH_HONOR_BLUE, the video trace's own #8fd8ff — so
 *  the badge and the video border read as the same thing
 *  (Jason's re-ruling the night it shipped; it was gold
 *  for its first hour); a deep-vineyard rim and the dark
 *  triangle keep it readable where it stands on gold light
 *  itself, and its SHAPE tells it apart from the rings and
 *  glows at a glance: a badge, not a ring, not a halo.
 *  STEADY — no .hb-glow, no breathing — a kept sign for
 *  the day. */
function WatchHonorMark({
  cx,
  cy,
  label,
}: {
  cx: number;
  cy: number;
  label?: string;
}) {
  const bx = cx + 8.5;
  const by = cy - 8.5;
  return (
    <g>
      {label ? <title>{label}</title> : null}
      <circle cx={bx} cy={by} r="7.6" fill={WATCH_HONOR_BLUE} opacity="0.22" />
      <circle
        cx={bx}
        cy={by}
        r="5.4"
        fill={WATCH_HONOR_BLUE}
        stroke="#0c1f16"
        strokeWidth="1.1"
        strokeOpacity="0.85"
      />
      <path
        d={`M ${bx - 1.7} ${by - 3} L ${bx + 3.1} ${by} L ${bx - 1.7} ${by + 3} Z`}
        fill="#10281c"
      />
    </g>
  );
}

/** THE BIBLE CROWN (Dec 20, 2026) — a small crown in white-gold
 *  (BIBLE_CROWN, lib/heartbeat-display.ts), seated ABOVE a
 *  place's heart: the crown of a whole Bible finished there.
 *  It is drawn for the places bibleCrownPlaces() names — from
 *  the first all-time completion (Jason's ruling, Dec 20,
 *  2026), the finest geography carrying the sign — and it is
 *  STEADY and PERMANENT: no .hb-glow, no
 *  breathing, and no day ever takes it back, because a finished
 *  Bible is not a day's feat. Its shape tells it apart from
 *  every other mark at a glance — not a ring (rings are the
 *  hundredfold's and the finished book's), not a badge (badges
 *  are the films'), not a heart (hearts are the lights' own
 *  cores): a crown, for the crown of life. A soft white-gold
 *  halo rests behind it and a deep-vineyard rim keeps it
 *  readable where it stands on gold light itself. One render
 *  constant decides its color — BIBLE_CROWN — so a re-ruling
 *  changes it in exactly one place. */
function BibleCrownMark({
  cx,
  cy,
  label,
}: {
  cx: number;
  cy: number;
  label?: string;
}) {
  // The crown sits above the heart, centered on its seat.
  const bx = cx;
  const by = cy - 12.5;
  return (
    <g>
      {label ? <title>{label}</title> : null}
      <circle cx={bx} cy={by} r="8.6" fill={BIBLE_CROWN} opacity="0.2" />
      <path
        d={`M ${bx - 7.2} ${by + 3.4} L ${bx - 7.2} ${by - 3.8} L ${bx - 3.4} ${by - 0.4} L ${bx} ${by - 5.2} L ${bx + 3.4} ${by - 0.4} L ${bx + 7.2} ${by - 3.8} L ${bx + 7.2} ${by + 3.4} Z`}
        fill={BIBLE_CROWN}
        stroke="#0c1f16"
        strokeWidth="1.1"
        strokeOpacity="0.85"
        strokeLinejoin="round"
      />
      <path
        d={`M ${bx - 7.2} ${by + 3.4} L ${bx + 7.2} ${by + 3.4}`}
        stroke="#0c1f16"
        strokeWidth="1.1"
        strokeOpacity="0.85"
      />
    </g>
  );
}

/** The crown as a small inline glyph for the line at the map's
 *  head — the same white-gold crown the disc wears, at type
 *  size. */
function BibleCrownGlyph() {
  return (
    <svg
      width="18"
      height="14"
      viewBox="0 0 24 18"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M 2.8 14.6 L 2.8 5.4 L 8 9.4 L 12 3.2 L 16 9.4 L 21.2 5.4 L 21.2 14.6 Z"
        fill={BIBLE_CROWN}
        stroke="#0c1f16"
        strokeWidth="1.4"
        strokeOpacity="0.55"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** THE HUNDREDFOLD RING (Oct 30, 2026) — the ivory ring's
 *  elder brother: a STEADY GOLD RING for a place whose shown
 *  day brought a hundred or more chapters read or heard (the
 *  decision is hundredfold() in lib/heartbeat-display.ts). It
 *  follows the ivory ring's own construction — a wide, faint
 *  pass under a narrower, clearer one — and it nests OUTSIDE
 *  that ring: for a silhouette, the gold stroke is clipped to
 *  the OUTSIDE of the place's shape (the mirror of the watch
 *  trace's inside clip: a clip of everything-but-the-shape,
 *  cut by even-odd), at doubled widths so the visible band
 *  stands beyond the border the ivory ring rests on; for a
 *  centroid light, a plain circle at the ivory ring's radius
 *  plus its own margin. STEADY — no .hb-glow, no breathing —
 *  a kept sign for the day. */
function HundredfoldRingMark({
  idKey,
  d,
  cx,
  cy,
  r,
  label,
}: {
  idKey: string;
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
  label: string;
}) {
  if (!d) {
    if (cx === undefined || cy === undefined || r === undefined) return null;
    return (
      <g>
        <title>{label}</title>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={HUNDREDFOLD_RING}
          strokeWidth="3.4"
          strokeOpacity="0.2"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={HUNDREDFOLD_RING}
          strokeWidth="1.5"
          strokeOpacity="0.9"
        />
      </g>
    );
  }
  const clipId = `hundredfold-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
  return (
    <g>
      <title>{label}</title>
      {/* the outside of the shape: a frame far larger than the
          disc, minus the silhouette itself (even-odd) */}
      <clipPath id={clipId}>
        <path
          d={`M-200 -200 H1200 V1200 H-200 Z ${d}`}
          clipRule="evenodd"
        />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path
          d={d}
          fill="none"
          stroke={HUNDREDFOLD_RING}
          strokeWidth="7.5"
          strokeOpacity="0.2"
        />
        <path
          d={d}
          fill="none"
          stroke={HUNDREDFOLD_RING}
          strokeWidth="4.4"
          strokeOpacity="0.88"
        />
      </g>
    </g>
  );
}

/** The northernmost point of a silhouette path and its
 *  width — the seat of the twofold's numeral. The vendored
 *  paths are absolute M/L pairs only, so the coordinate
 *  pairs scan directly. */
function pathTopSeat(d: string): { x: number; y: number; width: number } | null {
  const nums = d.match(/-?\d+\.?\d*(?:e-?\d+)?/g);
  if (!nums || nums.length < 2) return null;
  let topX = 0;
  let topY = Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  for (let i = 0; i + 1 < nums.length; i += 2) {
    const x = parseFloat(nums[i]);
    const y = parseFloat(nums[i + 1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < topY) {
      topY = y;
      topX = x;
    }
  }
  if (!Number.isFinite(topY) || !Number.isFinite(minX)) return null;
  return { x: topX, y: topY, width: maxX - minX };
}

/** THE "200" SEATED ON THE SECOND RING (Jason, Dec 1,
 *  2026): a little numeral in the ring's own gold family,
 *  centered on the ring's line at its top, so the line
 *  runs through the digits the way a number sits on a
 *  band. Engine-rendered SVG text — numerals only,
 *  legible by construction. Bright gold (#ffe1a1, the
 *  legend swatch's ring stroke) over a whisper of the
 *  deep ground at the glyphs' edge, so the digits read
 *  against the gold line behind them without a backing
 *  plate: the line stays visible between the digits,
 *  never punched out. */
function TwofoldNumeral({
  x,
  y,
  size,
}: {
  x: number;
  y: number;
  size: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="central"
      fill="#ffe1a1"
      stroke="#0a1f14"
      strokeWidth={size * 0.13}
      strokeOpacity="0.38"
      paintOrder="stroke"
      style={{
        fontSize: size,
        fontWeight: 700,
        fontFamily: "inherit",
        letterSpacing: "0.02em",
      }}
    >
      200
    </text>
  );
}

/** THE TWOFOLD RING (Dec 1, 2026) — the hundredfold's
 *  second ring: a STEADY GOLD RING nested OUTSIDE the
 *  first for a place whose shown day brought two hundred
 *  or more chapters read or heard (the decision is
 *  twofold() in lib/heartbeat-display.ts). The hundredfold
 *  ring's own construction, one seat farther out: for a
 *  silhouette, wider passes under the same outside clip,
 *  drawn BEFORE the hundredfold ring so its visible band
 *  stands beyond the first ring's; for a centroid light,
 *  a plain circle beyond the hundredfold's own radius.
 *  STEADY — no .hb-glow, no breathing.
 *
 *  THE NUMERAL (Jason, Dec 1, 2026): a little "200" sits
 *  on the ring at its top, the line running through it.
 *  It scales with its seat — a centroid ring carries it
 *  at full size; a silhouette carries it in proportion
 *  to its width, and a place too small to seat it
 *  honestly (its scaled size under 12 units) wears the
 *  two rings alone: the count is still named in the
 *  map's words, and the closer look enlarges small
 *  places until the numeral can sit. */
function TwofoldRingMark({
  idKey,
  d,
  cx,
  cy,
  r,
  label,
}: {
  idKey: string;
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
  label: string;
}) {
  if (!d) {
    if (cx === undefined || cy === undefined || r === undefined) return null;
    return (
      <g>
        <title>{label}</title>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={HUNDREDFOLD_RING}
          strokeWidth="3.4"
          strokeOpacity="0.2"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={HUNDREDFOLD_RING}
          strokeWidth="1.5"
          strokeOpacity="0.9"
        />
        <TwofoldNumeral x={cx} y={cy - r} size={24} />
      </g>
    );
  }
  const clipId = `twofold-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
  const seat = pathTopSeat(d);
  const numeralSize = seat ? Math.min(24, (seat.width - 6) * 0.32) : 0;
  return (
    <g>
      <title>{label}</title>
      <clipPath id={clipId}>
        <path
          d={`M-200 -200 H1200 V1200 H-200 Z ${d}`}
          clipRule="evenodd"
        />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path
          d={d}
          fill="none"
          stroke={HUNDREDFOLD_RING}
          strokeWidth="15"
          strokeOpacity="0.2"
        />
        <path
          d={d}
          fill="none"
          stroke={HUNDREDFOLD_RING}
          strokeWidth="11.5"
          strokeOpacity="0.88"
        />
      </g>
      {seat && numeralSize >= 12 ? (
        <TwofoldNumeral x={seat.x} y={seat.y - 4} size={numeralSize} />
      ) : null}
    </g>
  );
}

/** STILL KNOCKING (Oct 30, 2026) — a SOFT PURPLE GLOW for a
 *  place whose shown day brought a hundred or more visits
 *  (the decision is stillKnocking() in
 *  lib/heartbeat-display.ts). Not a ring — rings belong to
 *  the Word's feats; visits are the seeking family and live
 *  in the glow. The construction is the light's own: the
 *  place's shape filled with royal purple (STILL_KNOCKING_
 *  GLOW, #a855f7 — a hue the map spends nowhere else) and
 *  passed through the map's soft blur, with a second blurred
 *  pass along its rim, so the color blooms past the border
 *  as a halo around the light. The layer is drawn UNDER the
 *  lights themselves, so gold keeps a place's inside and
 *  purple keeps its outside; for a centroid light, a blurred
 *  purple circle wider than the light's own halo, over a
 *  faint steady disc of the same purple. STEADY — no
 *  .hb-glow, no breathing — a kept sign for the day.
 *
 *  WITHIN BORDERS — THE SUBDIVISION TREATMENT (Oct 30,
 *  2026, Jason's eye, corrected four times in one night).
 *  Florida, the first true wearer (102 visits), showed NO
 *  visible purple: a small state's blurred shape under the
 *  map's brightest gold light washed out entirely. The
 *  first fix gave the glow a true halo — a soft purple
 *  disc at the state's centroid, blooming past its rings.
 *  It read at last, but as a round BLOB: on Jason's own
 *  phone screenshot the purple spilled far past Florida's
 *  borders, over the Gulf, the Atlantic, and up toward
 *  Georgia — claiming ground Florida never earned. His
 *  ruling: "don't we want the purple inside the borders
 *  of Florida?" The map's honesty is geographic: a mark
 *  colors only the place that earned it. So the halo is
 *  GONE, and a subdivision's glow (withinBorders) is two
 *  within-borders parts: THIS mark lays the state's own
 *  shape filled with the purple, UNBLURRED, at 0.85,
 *  under the lights as before — the body itself tints,
 *  strongest where a light or an ember is thin — and
 *  StillKnockingTraceMark (below) carries the readable
 *  sign: a purple FRAME just INSIDE the border, above
 *  the lights, in the watch trace's grammar, at the
 *  legend purple's full strength (the centered
 *  border line this mark first paired with hid under
 *  the rings, and the gold washed the fill pale beside
 *  the legend's swatch — Jason caught both). Nothing
 *  purple stands outside the border line. Country
 *  callers pass no withinBorders: their soft bloom is
 *  untouched. */
function StillKnockingGlowMark({
  d,
  cx,
  cy,
  r,
  withinBorders,
  label,
  filterId,
}: {
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
  withinBorders?: boolean;
  label: string;
  filterId: string;
}) {
  if (!d) {
    if (cx === undefined || cy === undefined || r === undefined) return null;
    return (
      <g>
        <title>{label}</title>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={STILL_KNOCKING_GLOW}
          fillOpacity="0.18"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={STILL_KNOCKING_GLOW}
          fillOpacity="0.55"
          filter={`url(#${filterId})`}
        />
      </g>
    );
  }
  if (withinBorders) {
    // A SUBDIVISION'S GLOW (within borders — see the note
    // above): the state's own shape filled with the purple,
    // UNBLURRED, so not a hair of color stands outside its
    // border, and strong (0.85) so the body tints through
    // where the gold above it is thin. No rim pass here —
    // the readable sign is StillKnockingTraceMark's inner
    // trace, drawn above the lights in its own layer; this
    // fill is the body under it.
    return (
      <g>
        <title>{label}</title>
        <path
          d={d}
          fill={STILL_KNOCKING_GLOW}
          fillRule="evenodd"
          fillOpacity="0.85"
        />
      </g>
    );
  }
  return (
    <g>
      <title>{label}</title>
      <path
        d={d}
        fill={STILL_KNOCKING_GLOW}
        fillRule="evenodd"
        fillOpacity="0.55"
        filter={`url(#${filterId})`}
      />
      <path
        d={d}
        fill="none"
        stroke={STILL_KNOCKING_GLOW}
        strokeWidth="2.5"
        strokeOpacity="0.3"
        filter={`url(#${filterId})`}
      />
    </g>
  );
}

/** THE STILL-KNOCKING INNER TRACE (Oct 30, 2026 — the
 *  third drawing of the mark in one night, each step
 *  corrected by Jason's eye). The within-borders fix
 *  first traced the state's own border in the purple,
 *  centered on the border line, above the lights. Jason
 *  looked at his phone and caught two things. (1) COLOR:
 *  the purple on the map read pale LAVENDER beside the
 *  legend's still-knocking swatch — the same #a855f7 in
 *  the can, but the fill lies under the gold light and
 *  the gold washes it, and the centered line hid under
 *  the rings that rest on the border. On screen they
 *  were not the same color. (2) THE IVORY RING: asked
 *  whether a top-layer purple line would REPLACE the
 *  ivory book-finished ring, Jason's answer settled the
 *  geometry for good — never: ivory (a book finished)
 *  and gold (the hundredfold) keep their seats OUTSIDE
 *  a place's line, untouched. So the purple takes the
 *  one seat that is wholly its own: INSIDE the border,
 *  in the watch trace's own grammar (Jason's design —
 *  the blue trace reads crisp in his screenshot for
 *  exactly this reason). The construction mirrors
 *  WatchTraceMark — strokes clipped to the silhouette,
 *  so only their inner halves show — set DEEPER by a
 *  mask: the mask keeps the shape and erases a 6-wide
 *  stroke's band around the border, so the trace's
 *  visible bands begin 3 units inside the line, clear
 *  of the watch trace's own ground (its core fills
 *  0→1.5 in, its skirt reaches 3). The knocking trace
 *  as first drawn: a soft pass (stroke 13 at 0.40,
 *  visible 3→6.5 in) under a core pass (stroke 9 at
 *  0.95, visible 3→4.5 in — the watch core's own
 *  1.5-unit width, at the legend purple's strength).
 *  Drawn ABOVE the gold
 *  light fills: nothing washes over it, so the purple
 *  on the map IS the legend's purple. The two inner
 *  traces share no ground — blue hugs the border,
 *  purple stands deeper — and where a place has earned
 *  both, they read as two separate lines. STEADY — no
 *  .hb-glow, no breathing. It carries no <title>: the
 *  glow under the lights already voices the place; this
 *  is the same sign, drawn where eyes land.
 *
 *  THE FRAME (Oct 30, 2026, the fourth drawing, later
 *  the same night — Jason's PHONE ruled on the third).
 *  The browser checks passed the thin trace too
 *  easily: they render wider than his 390px-class
 *  Android, and on his screen the purple inside
 *  Florida still read "pretty pale" — a 1.5-unit core
 *  of true color is ~3.5px in the panel there and next
 *  to nothing on the disc, and the state's body is
 *  dominated by the pale under-gold fill. PHONE FIRST,
 *  then: the trace is now a FRAME inside the border.
 *  Same mask (the visible band still begins 3 units
 *  in; the seats are unchanged — blue keeps 0→1.5,
 *  the rings keep the outside). A shoulder pass
 *  (stroke 14 at 0.55, visible 3→7 in) under a core
 *  pass (stroke 12 at 1.0 — full strength, no step
 *  down — visible 3→6 in): THREE units of the legend's
 *  own #a855f7, exactly double the third drawing's
 *  core, then one unit of the shoulder's moderate
 *  violet (6→7 in) grading into the gold body. The
 *  whole visible band is 4 units: in the closer-look
 *  panel (157 units across ~370px of phone screen,
 *  ~2.36px a unit) that is ~9–10px, ~7px of it true
 *  purple; on the disc (1000 units across the same
 *  width) it is ~1.5px — a small mark there, as it
 *  must be: the panel is where this honor lives. THE
 *  PENINSULA, honestly: Florida's peninsula is only
 *  ~8–10 units wide, so each coast's frame — 3 masked
 *  units plus 4 of band — reaches past the middle and
 *  the two frames MEET: the peninsula wears graded
 *  purple across its whole width, the full-strength
 *  cores joining at its center as a violet spine of
 *  TRUE color, not the pale stripe of the third
 *  drawing. The panhandle is wide enough to keep a
 *  true frame with gold inside it. Accepted geometry,
 *  named here so no one later mistakes the spine for
 *  a flaw. */
function StillKnockingTraceMark({
  idKey,
  d,
}: {
  idKey: string;
  d: string;
}) {
  const clipId = `knocking-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
  const maskId = `knockingmask-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
  return (
    <g aria-hidden="true">
      <clipPath id={clipId}>
        <path d={d} />
      </clipPath>
      <mask
        id={maskId}
        maskUnits="userSpaceOnUse"
        x="-100"
        y="-100"
        width="1200"
        height="1200"
      >
        <path d={d} fill="white" />
        <path d={d} fill="none" stroke="black" strokeWidth="6" />
      </mask>
      <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
        <path
          d={d}
          fill="none"
          stroke={STILL_KNOCKING_GLOW}
          strokeWidth="14"
          strokeOpacity="0.55"
        />
        <path
          d={d}
          fill="none"
          stroke={STILL_KNOCKING_GLOW}
          strokeWidth="12"
          strokeOpacity="1"
        />
      </g>
    </g>
  );
}

/** THE UNSAID DEEP TIER (Oct 30, 2026) — the same
 *  construction as the still-knocking glow above, in the
 *  deeper purple (STILL_KNOCKING_DEEP_GLOW, #7e22ce), for
 *  a divided country whose shown day brought two hundred
 *  or more visits in all (the decision is
 *  countryStillKnockingDeepOn() in
 *  lib/heartbeat-display.ts; a thousand when first ruled,
 *  re-ruled to two hundred Nov 4, 2026). Deliberately
 *  voiceless: Jason ruled it "just unsaid" — no <title>
 *  here, and no legend row, chip, aria, or caption
 *  anywhere names it. It is drawn first among the disc's
 *  marks, under every light, so the states' own glows
 *  bloom inside it. STEADY — no .hb-glow, no breathing.
 *  Disc only: the closer-look panel holds states, not
 *  the country.
 *
 *  THE OUTSIDE SEAT (Jason, Nov 4, 2026 — "it glows on
 *  the outside of the country"): as first built, the
 *  mark filled the country's shape and passed it through
 *  the soft blur, so the purple's mass sat INSIDE the
 *  light and only its fringe crossed the border. The
 *  same construction now stands clipped to the country's
 *  OUTSIDE: the clip path is the whole canvas less the
 *  country's own shape (one path, clip-rule evenodd), so
 *  the blurred fill's bright heart hugs the border from
 *  outside and fades into the sea, the rim pass keeps
 *  only its outer half. AND WITHIN (Jason's refinement,
 *  later the same night — outside bright, inside lit
 *  but dimmer): the country is lit from within as well,
 *  the same blurred fill drawn first at a clearly lower
 *  strength (0.22 against the halo's 0.55), so the whole
 *  country reads kept in the purple while the rim
 *  carries the main light. The centroid form keeps the
 *  same grammar: a dim filled circle (0.2) within its
 *  rings. */
function StillKnockingDeepGlowMark({
  idKey,
  d,
  cx,
  cy,
  r,
  filterId,
}: {
  idKey: string;
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
  filterId: string;
}) {
  if (!d) {
    if (cx === undefined || cy === undefined || r === undefined) return null;
    const ring = Math.max(6, r * 0.6);
    return (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={STILL_KNOCKING_DEEP_GLOW}
          fillOpacity="0.2"
          filter={`url(#${filterId})`}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r + ring / 2}
          fill="none"
          stroke={STILL_KNOCKING_DEEP_GLOW}
          strokeWidth={ring}
          strokeOpacity="0.5"
          filter={`url(#${filterId})`}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r + ring + 1.25}
          fill="none"
          stroke={STILL_KNOCKING_DEEP_GLOW}
          strokeWidth="2.5"
          strokeOpacity="0.3"
          filter={`url(#${filterId})`}
        />
      </g>
    );
  }
  const clipId = `deepoutside-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
  return (
    <g>
      <path
        d={d}
        fill={STILL_KNOCKING_DEEP_GLOW}
        fillRule="evenodd"
        fillOpacity="0.22"
        filter={`url(#${filterId})`}
      />
      <clipPath id={clipId}>
        <path d={`M-200 -200 H1200 V1200 H-200 Z ${d}`} clipRule="evenodd" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path
          d={d}
          fill={STILL_KNOCKING_DEEP_GLOW}
          fillRule="evenodd"
          fillOpacity="0.55"
          filter={`url(#${filterId})`}
        />
        <path
          d={d}
          fill="none"
          stroke={STILL_KNOCKING_DEEP_GLOW}
          strokeWidth="2.5"
          strokeOpacity="0.3"
          filter={`url(#${filterId})`}
        />
      </g>
    </g>
  );
}

/** THE WHOLE-EARTH GLOW'S RIM (Nov 4, 2026) — the
 *  covenant bow (Genesis 9: the bow set in the clouds
 *  over the whole earth) resting on the disc's rim, for
 *  a day whose visits across the whole world reached a
 *  thousand (the decision is worldGlowOn() in
 *  lib/heartbeat-display.ts). The six muted stops of
 *  WORLD_GLOW_STOPS drawn as two blurred passes around
 *  the rim's own seat — r=490, the hairline's circle,
 *  which does not scale with the map group: the bow is
 *  the frame's, not the land's — a wide faint underlay
 *  (30 units at 0.45) and a narrower clearer core (14
 *  at 0.6). Each band is a sixth of the circle
 *  (pathLength 360, one 60-unit dash per stop, the
 *  spectrum starting at the top and running clockwise),
 *  and the bow's own blur (stdDeviation 10) blends every
 *  band into its neighbors, so it reads as one kept,
 *  quiet light — unmistakably a bow, never a circus
 *  rainbow. Drawn LAST in the disc, resting over the
 *  rim and whatever stands at the edge alike. Voiceless
 *  like its family: no <title>, and no legend, chip,
 *  aria, or caption anywhere names it — "only we know." */
function WorldGlowRimMark({ filterId }: { filterId: string }) {
  return (
    <g>
      {WORLD_GLOW_STOPS.map((color, i) => (
        <circle
          key={`bow-wide-${i}`}
          cx="500"
          cy="500"
          r="490"
          pathLength={360}
          fill="none"
          stroke={color}
          strokeWidth="30"
          strokeOpacity="0.45"
          strokeDasharray="60 300"
          strokeDashoffset={90 - 60 * i}
          filter={`url(#${filterId})`}
        />
      ))}
      {WORLD_GLOW_STOPS.map((color, i) => (
        <circle
          key={`bow-core-${i}`}
          cx="500"
          cy="500"
          r="490"
          pathLength={360}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeOpacity="0.6"
          strokeDasharray="60 300"
          strokeDashoffset={90 - 60 * i}
          filter={`url(#${filterId})`}
        />
      ))}
    </g>
  );
}

/** PRAYING HANDS (Nov 3, 2026 — Jason saw the candle
 *  live and ruled: same color and feel, but the center
 *  should be "a little like prayer hands") — the glyph
 *  at the prayer light's heart, drawn once and used by
 *  both the map mark and its legend swatch. Two palms
 *  pressed together, fingers pointing up: each hand is
 *  its own shape, so the candle amber glows through the
 *  seam where they meet; the left hand wears the plain
 *  cream, the right the same cream deepened a step (the
 *  soft amber shading), and the thumbs lie across the
 *  front as two long amber ridges running down from the
 *  seam. Bold and simple on purpose — at the map's size
 *  the split form and the ridges are what read; no fine
 *  detail is attempted. Glyph space: 14.8 tall, 8.1
 *  wide, origin at its center; callers scale it to the
 *  flame's old footprint. */
function PrayingHandsGlyph({
  x,
  y,
  scale,
  rotate,
}: {
  x: number;
  y: number;
  scale: number;
  /** Extra on-screen rotation in degrees (Nov 7, 2026 — the
   *  closer-look panel seats its marks inside the panel's
   *  rotated group, so a glyph there must counter-rotate to
   *  stand right side up on the viewer's screen; see
   *  PrayerHandsMarkPanel). */
  rotate?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y})${rotate ? ` rotate(${rotate})` : ""} scale(${scale})`}
    >
      <path
        d="M -0.35 -7.4 C -1.5 -7.3 -2.6 -6.2 -3 -4.8 C -3.5 -3.2 -3.9 -1.2 -4 0.8 C -4.05 2.6 -3.6 4.4 -2.9 5.7 L -3.6 7.4 L -1.15 7.4 L -0.6 5.9 C -0.4 3.6 -0.35 1 -0.35 -1.6 C -0.35 -4 -0.35 -5.8 -0.35 -7.4 Z"
        fill="#fff6da"
      />
      <path
        d="M 0.35 -7.4 C 1.5 -7.3 2.6 -6.2 3 -4.8 C 3.5 -3.2 3.9 -1.2 4 0.8 C 4.05 2.6 3.6 4.4 2.9 5.7 L 3.6 7.4 L 1.15 7.4 L 0.6 5.9 C 0.4 3.6 0.35 1 0.35 -1.6 C 0.35 -4 0.35 -5.8 0.35 -7.4 Z"
        fill="#ffe9b0"
      />
      <path
        d="M -0.52 -2.8 C -1.3 -1.2 -2 0.3 -2.6 1.7"
        fill="none"
        stroke="#f08a24"
        strokeWidth="0.62"
        strokeLinecap="round"
        strokeOpacity="0.88"
      />
      <path
        d="M 0.52 -2.8 C 1.3 -1.2 2 0.3 2.6 1.7"
        fill="none"
        stroke="#f08a24"
        strokeWidth="0.62"
        strokeLinecap="round"
        strokeOpacity="0.88"
      />
    </g>
  );
}

/** THE PRAYER LIGHT (Nov 2, 2026) — a warm, candle-like
 *  glow for the Philippines, a place being prayed for
 *  before the Word has been opened there (the decisions
 *  are prayerLightOn / prayerAnsweredToday in the
 *  component; the color is PRAYER_CANDLE in
 *  lib/heartbeat-display.ts). The construction keeps it
 *  unmistakably a candle and never a count: the country's
 *  own shape rests in the candle amber — a soft blurred
 *  pass under a steadier one, so the archipelago itself
 *  glows the way a candle lights a room — and at its
 *  center a small pair of PRAYING HANDS stands where a
 *  flame first stood (Nov 3, 2026, Jason's ruling: same
 *  color and feel, hands at the heart — see
 *  PrayingHandsGlyph above). No bright heart (hearts
 *  belong to chapter lights), no ring, no trace, and a
 *  breathing all its own — .hb-prayer, slower and
 *  shallower than the lights' .hb-glow, and still under
 *  reduced motion. */
function PrayerLightMark({
  d,
  cx,
  cy,
  label,
}: {
  d: string;
  cx: number;
  cy: number;
  label: string;
}) {
  return (
    <g className="hb-prayer">
      <title>{label}</title>
      <path
        d={d}
        fill={PRAYER_CANDLE}
        fillRule="evenodd"
        fillOpacity="0.5"
        filter="url(#hb-soft)"
      />
      <path
        d={d}
        fill={PRAYER_CANDLE}
        fillRule="evenodd"
        fillOpacity="0.34"
        stroke="#ffd9a0"
        strokeWidth="0.8"
        strokeOpacity="0.5"
      />
      <circle
        cx={cx}
        cy={cy}
        r="15"
        fill={PRAYER_CANDLE}
        opacity="0.4"
        filter="url(#hb-soft)"
      />
      <PrayingHandsGlyph x={cx} y={cy} scale={0.77} />
    </g>
  );
}

/** HANDS IN THE ARCH (Nov 11, 2026 — Jason's crown,
 *  option B of the prayer-mark options sheet,
 *  map-design/prayer-mark-options-2026-11-11): the
 *  construction every knocking-place prayer mark wears,
 *  drawn ONCE here so the Earth map, the closer-look
 *  panel, and the legend swatch can never drift apart
 *  (the Nov 6 lesson). Geometry verbatim from the
 *  crowned sheet (build_sheet.py mark_B), in mark-local
 *  units about the mark's heart: the candle-amber hands
 *  (PrayingHandsGlyph, unchanged) seated a breath below
 *  center inside an open IVORY doorway — arch path and
 *  sill at a constant 2.6 weight, ivory #f6efdb (the
 *  legend's own text ivory). NO amber halo: the halo was
 *  the confusion Jason caught (Nov 11) — at map size the
 *  glyph inside it rendered ~3px wide, invisible, and
 *  all the eye received was a warm amber glow, which is
 *  exactly what a reading light is. No other mark on the
 *  map wears a drawn container; lights are borderless
 *  glows, so the doorway's silhouette separates the sign
 *  in the first glance, and the shape quietly IS the
 *  meaning — a door being knocked at. The breathing
 *  stays the prayer's own (.hb-prayer on the callers'
 *  group — an opacity breath, 0.7→1; it brightens no
 *  glow, because there is no glow left to brighten).
 *  `rotate` turns the WHOLE construction about the
 *  mark's own heart (the panel's counter-rotation — a
 *  circle never showed its turn, an arch does, so the
 *  doorway counter-rotates with the hands as one rigid
 *  shape; rotation about the heart moves nothing's
 *  seat).
 *  (Nov 11, 2026, evening — Jason's grade of the shipped
 *  mark: the arch's arcs were BLOCKING the places under
 *  them — Belgium and Michigan named, a small country
 *  and a mid-size state swallowed by the doorway. His
 *  fix, applied here: the doorway drawn a third smaller
 *  and ghostlier, the hands untouched. The arch group
 *  now scales 0.67 about the mark's heart — footprint
 *  23 wide × 26 tall becomes 15.4 × 17.4; the crowned
 *  path itself is unchanged, only its rendering shrinks
 *  — and carries its own opacity 0.55, so the land shows
 *  through the arcs (the callers' .hb-prayer breath,
 *  0.7→1, multiplies over the whole mark as before).
 *  The local stroke rises 2.6 → 3 so the rendered weight
 *  lands at ≈2.0: thinner than the crown's 2.6, still a
 *  doorway's silhouette at map size. The hands keep
 *  their exact seat, scale, and full presence — the
 *  sign still reads hands-first; the door now frames
 *  them instead of covering the neighborhood.) */
function PrayerArchHands({
  cx,
  cy,
  glyphScale,
  rotate,
}: {
  cx: number;
  cy: number;
  glyphScale: number;
  rotate?: number;
}) {
  return (
    <g transform={rotate ? `rotate(${rotate} ${cx} ${cy})` : undefined}>
      <g transform={`translate(${cx} ${cy}) scale(0.67)`} opacity="0.55">
        <path
          d="M -9 11 L -9 -3 C -9 -10.5 -5.2 -15 0 -15 C 5.2 -15 9 -10.5 9 -3 L 9 11"
          fill="none"
          stroke="#f6efdb"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="-11.5"
          y1="11"
          x2="11.5"
          y2="11"
          stroke="#f6efdb"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <PrayingHandsGlyph x={cx} y={cy + 0.6} scale={glyphScale} />
    </g>
  );
}

/** THE PRAYER HANDS (Nov 5, 2026 — Jason's word) — the
 *  candle's glyph set free of the candle: a small pair of
 *  praying hands at a place's heart, for a place that has
 *  opened the app in the record but never read or heard a
 *  chapter there. No fill, no ring, no count: the hands
 *  themselves, breathing on the candle's own slow
 *  .hb-prayer, are the whole sign — we are praying for
 *  this place, and whoever sees it is invited to pray and
 *  to open the Word for their neighbors. The glyph is the
 *  candle's own (PrayingHandsGlyph), a step smaller, so at
 *  a country's heart it reads as a kept prayer and never
 *  competes with the day's lights.
 *  (Nov 11, 2026 — Jason's crown, "Hands in the Arch":
 *  the whisper of candle amber this mark once breathed
 *  over is GONE, and the hands now sit in the ivory
 *  doorway — see PrayerArchHands above for why.) */
function PrayerHandsMark({
  cx,
  cy,
  label,
}: {
  cx: number;
  cy: number;
  label: string;
}) {
  return (
    <g className="hb-prayer">
      <title>{label}</title>
      <PrayerArchHands cx={cx} cy={cy} glyphScale={0.55} />
    </g>
  );
}

/** THE PRAYER HANDS, IN THE CLOSER LOOK (Nov 5, 2026;
 *  seat corrected Nov 7, 2026 at Jason's word — "change
 *  the prayer hands on America to go right side up when
 *  you look at them on the screen and make them a little
 *  smaller so they kind of fit in the state"): the panel
 *  is drawn in its rotated frame (US_PANEL_TRANSFORM,
 *  rotate(263.24 342.6 477.2)), so a glyph seated raw
 *  inside it stands SIDEWAYS on the viewer's screen.
 *  The hands therefore counter-rotate by -263.24° about
 *  their own heart — the position still comes from the
 *  panel group, exactly once (see the double-rotation
 *  note inside the mark); only the glyph's own direction
 *  changes, so the hands stand right side up on screen,
 *  fingertips pointing at the top of the panel like
 *  every other pair of hands on the map. And smaller —
 *  scale 0.8 → 0.6 — so a pair sits WITHIN its state
 *  instead of spanning it. Before/after, computed: at
 *  0.8 the glyph spans 6.5 × 11.8 map units; at 0.6 it
 *  spans 4.9 × 8.9. Same candle amber, same slow
 *  breathing. The soft blur is the panel's own filter
 *  (hb-soft-us).
 *  (Nov 11, 2026 — Jason's crown, "Hands in the Arch":
 *  the halo and its blur are gone here too, and the
 *  panel wears the SAME PrayerArchHands construction
 *  as the disc — same paths, glyph still 0.6 — with the
 *  -263.24° counter-rotation now turning the whole
 *  doorway about the mark's heart instead of the glyph
 *  alone, so the arch stands upright on screen exactly
 *  as the hands always did. One construction, both
 *  surfaces: they cannot drift apart again.) */
function PrayerHandsMarkPanel({
  cx,
  cy,
  label,
}: {
  cx: number;
  cy: number;
  label: string;
}) {
  /* NO positional transform of its own (Nov 5, 2026, late —
   * the double rotation bug): this mark is rendered INSIDE
   * the panel's rotated group, which already seats every
   * mark once. An earlier version wrapped the glyph in the
   * panel transform a second time, so the panel's hands were
   * rotated twice and landed in the wrong states — two pairs
   * rotated clean out of the panel's frame, one pair pushed
   * below Texas. Jason saw it on his phone ("not in the
   * correct spots") before any check did. The group outside
   * does the seating; this mark only draws, at the state's
   * own heart, exactly like its sibling marks in the same
   * group. (Nov 7, 2026: the glyph DOES carry its own
   * counter-rotation below — rotation about the glyph's own
   * center moves nothing's seat; it only turns the hands
   * upright on screen. Different thing from re-applying the
   * panel transform, which moved the seat.) */
  return (
    <g className="hb-prayer">
      <title>{label}</title>
      <PrayerArchHands cx={cx} cy={cy} glyphScale={0.6} rotate={-263.24} />
    </g>
  );
}

/** PRAYER ANSWERED (Nov 2, 2026 — Jason: "that one would
 *  be big") — the candle's successor for ONE day: the first
 *  day a prayed-for place records chapter activity. For
 *  most of its life the mark was big on purpose — a wide,
 *  radiant burst, raised off the place from Nov 5, 2026 so
 *  the day's other lights stayed visible beneath it.
 *
 *  THE SMALL MARK AT HOME (Dec 1, 2026 — Jason's settled
 *  ruling, the day the lift retired): looking at the map,
 *  Jason ruled that the raised suns "cover all the rest of
 *  the map for readability" — so the burst is retired, and
 *  the testimony moved into words at the map's head (the
 *  line above the disc, with its one sunburst emblem; see
 *  answeredNames in the component). What the place itself
 *  keeps is small and at home: its own traced shape in low
 *  gold, exactly as it rested beneath the old sun, and one
 *  small gold-white ring around its heart — the answered
 *  ring of the old burst, shrunk to the heart's own scale
 *  (r=10.5 against the heart's 4.0 halo), in the ivory
 *  ring's double-stroke grammar. It breathes on the
 *  lights' .hb-glow, claims no ground beyond the place's
 *  own shape, and covers no neighbor's light. Drawn last
 *  in the disc's group, over the ordinary light the day
 *  also earned — the day after, only that light remains.
 *  A place known only by its center (no shape to trace)
 *  wears the same ring a little wider (r=15), around the
 *  fuller light a centroid carries. */
function AnsweredHomeMark({
  d,
  cx,
  cy,
  r = 10.5,
  label,
}: {
  d: string;
  cx: number;
  cy: number;
  r?: number;
  label: string;
}) {
  return (
    <g className="hb-glow">
      <title>{label}</title>
      {/* The place's own traced shape, in low gold at
          home — the ground the old sun rested over, kept
          exactly as it was; it fills nothing but the
          place itself. */}
      {d ? (
        <path d={d} fill="#ffdf8a" fillRule="evenodd" fillOpacity="0.18" />
      ) : null}
      {/* The small answered ring at the heart — the old
          burst's ring in miniature: a soft wide pass under
          a bright thin one, the double-stroke grammar
          every ring on this map speaks. */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="#fff3c4"
        strokeWidth="5"
        strokeOpacity="0.22"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="#fff3c4"
        strokeWidth="2"
        strokeOpacity="0.95"
      />
      <circle cx={cx} cy={cy} r="3.2" fill="#fff8dc" opacity="0.9" />
    </g>
  );
}

/** THE GOLDEN SCROLL GLYPH (Nov 3, 2026) — a small unrolled
 *  scroll in the family's own colors: gold rolls, cream
 *  parchment, two quiet gold lines where the writing would
 *  rest. Drawn once, inline, so the honor above the disc
 *  needs no image file and no emblem — the emblem's rules
 *  are not this element's, and none is used. Decorative:
 *  the line of text beside it carries the whole meaning. */
function GoldenScrollGlyph() {
  return (
    <svg
      viewBox="0 0 40 28"
      width="22"
      height="16"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      <rect x="6" y="5" width="28" height="18" rx="2" fill="#f7ead0" />
      <line
        x1="12.5"
        y1="11.5"
        x2="27.5"
        y2="11.5"
        stroke="#b98a2f"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="12.5"
        y1="16.5"
        x2="23"
        y2="16.5"
        stroke="#b98a2f"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect x="3.5" y="2.5" width="5.5" height="23" rx="2.75" fill="#e4b95c" />
      <rect x="31" y="2.5" width="5.5" height="23" rx="2.75" fill="#e4b95c" />
    </svg>
  );
}

/** THE ANSWERED SUNBURST GLYPH (Dec 1, 2026) — the one
 *  sunburst that remains on the map, shrunk to an emblem:
 *  it stands at the left of the answered line at the map's
 *  head (Jason's placement: "that big sun burst looking
 *  thingy can be to the left of that?"), drawn in the old
 *  burst's own grammar — twelve short rays, the gold-white
 *  ring in its double stroke, a bright core — at the size
 *  of the line it introduces. One mark total, above the
 *  disc, never over land. Decorative: the line of text
 *  beside it carries the whole meaning. */
function AnsweredSunGlyph() {
  const rays = Array.from({ length: 12 }, (_, k) => {
    const a = (Math.PI / 6) * k;
    return {
      x1: 20 + 10.5 * Math.cos(a),
      y1: 20 + 10.5 * Math.sin(a),
      x2: 20 + 14.5 * Math.cos(a),
      y2: 20 + 14.5 * Math.sin(a),
    };
  });
  return (
    <svg
      viewBox="0 0 40 40"
      width="26"
      height="26"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      {rays.map((r, k) => (
        <line
          key={k}
          x1={r.x1}
          y1={r.y1}
          x2={r.x2}
          y2={r.y2}
          stroke="#ffe9a8"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />
      ))}
      <circle
        cx="20"
        cy="20"
        r="8.5"
        fill="none"
        stroke="#fff3c4"
        strokeWidth="3.4"
        strokeOpacity="0.22"
      />
      <circle
        cx="20"
        cy="20"
        r="8.5"
        fill="none"
        stroke="#fff3c4"
        strokeWidth="1.7"
        strokeOpacity="0.95"
      />
      <circle cx="20" cy="20" r="3.4" fill="#fff8dc" />
    </svg>
  );
}

function toMapCountry(row: HbCountryRow): MapCountry {
  const geo = world.countries[row.code] ?? null;
  const extra = geo ? null : world.extraCentroids?.[row.code] ?? null;
  return {
    ...row,
    geo,
    centroid: geo
      ? { cx: geo.cx, cy: geo.cy }
      : extra
        ? { cx: extra.cx, cy: extra.cy }
        : null,
  };
}

export default function BodyHeartbeat({ fixture }: BodyHeartbeatProps = {}) {
  const [live, setLive] = useState<LiveData | null>(fixture ?? null);
  // TRUTH GATE (Oct 19, exam item D): the checked-in snapshot opens at
  // zero, and until the first live fetch has answered — one way or the
  // other — the counters print NO number at all, so a stale zero can
  // never dress up as the count on first paint. The fetch settling in
  // the `finally` below is what opens the gate; fixture mode is
  // settled by definition (its numbers are its own test data).
  const [settled, setSettled] = useState(Boolean(fixture));
  // DAY BROWSING (Oct 24, 2026): the day shown on the map. null is
  // today — the live default, rendering exactly as it always has.
  // A date string is a past day from the live record, rendered from
  // the payload's history below.
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // MAP ZOOM (Nov 6, 2026 — Jason's ruling: "buttons AND pinch
  // together"). The disc zooms by narrowing its viewBox — the SVG
  // is vector, so it stays sharp at every step — while the figure
  // box itself never grows: page layout, the day-stepping row and
  // the legend below never move. Buttons step ×1.6 around the disc
  // center; a two-finger pinch zooms around the pinch midpoint;
  // one-finger drag pans while zoomed; a double tap toggles
  // between whole and close. Zoom is kept [1, 4] and the view is
  // clamped to the disc, so no one can lose the map. The wrapper
  // carries touch-action: none so the page never zooms instead.
  const WORLD_VIEWBOX = world.viewBox;
  const worldBoxParts = WORLD_VIEWBOX.split(/\s+/).map(Number);
  const worldW = worldBoxParts[2];
  const worldH = worldBoxParts[3];
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const mapTouch = useRef<{
    mode: "pending" | "pinch" | "pan";
    startDist: number;
    startZoom: number;
    anchorX: number;
    anchorY: number;
    startPanX: number;
    startPanY: number;
    lastX: number;
    lastY: number;
    startX: number;
    startY: number;
  } | null>(null);
  // True while a one-finger touch drags the zoomed map; drives
  // touch-action (Nov 6, 2026 scroll fix — see the svg below).
  const [mapDragging, setMapDragging] = useState(false);
  const clampView = useCallback(
    (z: number, px: number, py: number) => {
      const zz = Math.min(4, Math.max(1, z));
      const w = worldW / zz;
      const h = worldH / zz;
      const maxX = worldW - w;
      const maxY = worldH - h;
      return {
        zoom: zz,
        pan: {
          x: Math.min(maxX, Math.max(0, px)),
          y: Math.min(maxY, Math.max(0, py)),
        },
      };
    },
    [worldW, worldH],
  );
  const zoomStep = useCallback(
    (factor: number) => {
      const cx = pan.x + worldW / zoom / 2;
      const cy = pan.y + worldH / zoom / 2;
      const nz = Math.min(4, Math.max(1, zoom * factor));
      const nw = worldW / nz;
      const nh = worldH / nz;
      const next = clampView(nz, cx - nw / 2, cy - nh / 2);
      setZoom(next.zoom);
      setPan(next.pan);
    },
    [pan, zoom, clampView, worldW, worldH],
  );
  const zoomReset = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);
  const mapViewBox =
    zoom === 1
      ? WORLD_VIEWBOX
      : `${pan.x} ${pan.y} ${worldW / zoom} ${worldH / zoom}`;
  const mapPoint = useCallback(
    (el: SVGSVGElement, clientX: number, clientY: number) => {
      const rect = el.getBoundingClientRect();
      return {
        x: pan.x + ((clientX - rect.left) / rect.width) * (worldW / zoom),
        y: pan.y + ((clientY - rect.top) / rect.height) * (worldH / zoom),
      };
    },
    [pan, zoom, worldW, worldH],
  );
  const onMapTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    const el = e.currentTarget;
    if (e.touches.length === 2) {
      const [a, b] = [e.touches[0], e.touches[1]];
      const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const mid = mapPoint(el, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
      mapTouch.current = {
        mode: "pinch",
        startDist: dist,
        startZoom: zoom,
        anchorX: mid.x,
        anchorY: mid.y,
        startPanX: pan.x,
        startPanY: pan.y,
        lastX: (a.clientX + b.clientX) / 2,
        lastY: (a.clientY + b.clientY) / 2,
        startX: (a.clientX + b.clientX) / 2,
        startY: (a.clientY + b.clientY) / 2,
      };
      setMapDragging(true);
    } else if (e.touches.length === 1 && zoom > 1) {
      // One finger on a zoomed map starts as a CANDIDATE pan: which
      // way the swipe runs decides whether it pans the map or
      // scrolls the page (Nov 6, 2026 — see onMapTouchMove).
      mapTouch.current = {
        mode: "pending",
        startDist: 0,
        startZoom: zoom,
        anchorX: 0,
        anchorY: 0,
        startPanX: pan.x,
        startPanY: pan.y,
        lastX: e.touches[0].clientX,
        lastY: e.touches[0].clientY,
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
      };
    }
  };
  const onMapTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    const t = mapTouch.current;
    if (!t) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    if (t.mode === "pinch" && e.touches.length === 2) {
      const [a, b] = [e.touches[0], e.touches[1]];
      const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (t.startDist <= 0) return;
      const nz = Math.min(4, Math.max(1, t.startZoom * (dist / t.startDist)));
      const fracX = (t.anchorX - t.startPanX) / (worldW / t.startZoom);
      const fracY = (t.anchorY - t.startPanY) / (worldH / t.startZoom);
      const next = clampView(nz, t.anchorX - fracX * (worldW / nz), t.anchorY - fracY * (worldH / nz));
      setZoom(next.zoom);
      setPan(next.pan);
    } else if (t.mode === "pending" && e.touches.length === 1) {
      // A one-finger swipe on a zoomed map: mostly-HORIZONTAL
      // movement pans the map; a mostly-VERTICAL swipe is the
      // reader scrolling the page, so the gesture is released and
      // the page scrolls (Nov 6, 2026 — Jason: scrolling "sticks
      // right around the area that the zoom ins are at." The
      // blanket touch-action: none from the first zoom build held
      // every swipe over the map hostage; now the page keeps its
      // scroll and only sideways drags move the map. The browser
      // commits to one reading at touch-start, so a released
      // vertical swipe scrolls from the NEXT touch — this read
      // only ends the fight, which is what "clunky" felt like.)
      const dx = e.touches[0].clientX - t.startX;
      const dy = e.touches[0].clientY - t.startY;
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        t.mode = "pan";
        setMapDragging(true);
        t.lastX = e.touches[0].clientX;
        t.lastY = e.touches[0].clientY;
      } else {
        mapTouch.current = null;
      }
    } else if (t.mode === "pan" && e.touches.length === 1) {
      const dx = ((e.touches[0].clientX - t.lastX) / rect.width) * (worldW / zoom);
      const dy = ((e.touches[0].clientY - t.lastY) / rect.height) * (worldH / zoom);
      const next = clampView(zoom, pan.x - dx, pan.y - dy);
      setPan(next.pan);
      t.lastX = e.touches[0].clientX;
      t.lastY = e.touches[0].clientY;
    }
  };
  const onMapTouchEnd = () => {
    mapTouch.current = null;
    setMapDragging(false);
  };
  const onMapDoubleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (zoom > 1) {
      zoomReset();
      return;
    }
    const p = mapPoint(e.currentTarget, e.clientX, e.clientY);
    const nz = 2.2;
    const next = clampView(nz, p.x - worldW / nz / 2, p.y - worldH / nz / 2);
    setZoom(next.zoom);
    setPan(next.pan);
  };

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/heartbeat", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as LiveData;
      if (data && typeof data.totals?.chaptersRead === "number") {
        setLive(data);
      }
    } catch {
      /* the snapshot stands — the counting is never blocked by the display */
    } finally {
      setSettled(true);
    }
  }, []);

  useEffect(() => {
    // TEST VIEW: a supplied fixture is the whole data source — no
    // fetch of /api/heartbeat, no polling, no writes, ever.
    if (fixture) return;
    // The first load is the point of the effect — subscribing to an
    // external system (the live counter) and syncing its state in.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    // While a video is open in the app, the poll rests (the
    // video-open signal, lib/video-open.ts, Nov 5, 2026): the
    // numbers simply stand during the film, and the first tick
    // after it closes refreshes them — a small phone's network
    // and CPU belong to the film while it plays.
    const id = setInterval(() => {
      if (!isVideoOpen()) void load();
    }, 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible" && !isVideoOpen())
        void load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load, fixture]);

  // LIFE IN THE WATER (Dec 4, 2026): the disc's ambient creatures
  // rest while the tab is hidden — pauseAnimations stills every
  // SMIL clock in the disc's SVG at once, and the first visible
  // moment resumes them where they left off. (The disc's own
  // breathing is CSS, not SMIL, and is untouched by this.)
  useEffect(() => {
    const onVis = () => {
      const svg = (document.getElementById("hb-life") as SVGElement | null)
        ?.ownerSVGElement;
      if (!svg) return;
      if (document.visibilityState === "hidden") svg.pauseAnimations();
      else svg.unpauseAnimations();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const gathering = !settled;
  const liveActive = Boolean(live?.live);
  const totals = liveActive && live ? live.totals : hb.totals;
  const today = liveActive && live ? live.today : hb.today;
  const { library, recent } = hb;
  const todayCount = today.chaptersRead + today.chaptersHeard;
  const allQuiet = totals.chaptersRead + totals.chaptersHeard === 0;
  const windowLabel = (hb.countriesWindow || "").trim();

  // Country rows from any day of the live record — today's, or a
  // past day's from the history (day browsing) — resolve the same
  // way: names resolved for display; positions resolve against the
  // vendored geography in toMapCountry.
  const normalizeCountryRows = (rows: LiveCountRow[]): HbCountryRow[] =>
    rows
      .map((c) => ({
        code: (c.code || "").toUpperCase(),
        name: regionName((c.code || "").toUpperCase()),
        read: c.read ?? 0,
        heard: c.heard ?? 0,
        total: c.total ?? (c.read ?? 0) + (c.heard ?? 0),
        opens: c.opens ?? 0,
        watches: c.watches ?? 0,
        books: c.books ?? 0,
        bookFinishedOn: c.bookFinishedOn ?? null,
        bibles: c.bibles ?? 0,
        bibleFinishedOn: c.bibleFinishedOn ?? null,
      }))
      // A place stands in the rows on ANY activity: chapters,
      // opens alone (Oct 27, 2026 — it rests on the map as an
      // ember, so the rows, the list, and the disc all see it),
      // or watches alone (Oct 29, 2026 — its blue inner trace must be
      // drawn, so the disc must see the row).
      .filter((c) => c.code && (c.total > 0 || c.opens > 0 || c.watches > 0))
      .sort(
        (a, b) =>
          b.total - a.total || b.opens - a.opens || b.watches - a.watches
      );

  // Today's live country rows.
  const liveRows: HbCountryRow[] =
    liveActive && live ? normalizeCountryRows(live.countries) : [];

  // Subdivision rows from any day of the live record (v3.1) — names
  // and positions resolve against the vendored subdivision
  // geography, keyed by full ISO 3166-2 code; a counted subdivision
  // always has a polygon there (the POST sanitizes against the
  // same tables).
  interface LiveSubdivisionDisplay extends HbCountryRow {
    country: string;
    geo: WorldCountry | null;
    /** The heart the DISC wears for this row: for a US state,
     *  the panel-seated heart (Nov 5, 2026 — Jason: the bottom
     *  map matches the top map regarding America); for any
     *  other subdivision, the vendored heart itself. The panel
     *  keeps reading s.geo directly — it is the source. */
    heart: { cx: number; cy: number } | null;
  }
  const normalizeSubdivisionRows = (
    rows: LiveSubdivisionRow[]
  ): LiveSubdivisionDisplay[] =>
    rows
      .map((s) => {
        const code = (s.code || "").toUpperCase();
        const geo = world.subdivisions?.[code] ?? null;
        return {
          code,
          name: s.name || geo?.name || code,
          read: s.read ?? 0,
          heard: s.heard ?? 0,
          total: s.total ?? (s.read ?? 0) + (s.heard ?? 0),
          opens: s.opens ?? 0,
          watches: s.watches ?? 0,
          books: s.books ?? 0,
          bookFinishedOn: s.bookFinishedOn ?? null,
          bibles: s.bibles ?? 0,
          bibleFinishedOn: s.bibleFinishedOn ?? null,
          country: (s.country || code.split("-")[0] || "").toUpperCase(),
          geo,
          heart: geo ? { cx: geo.cx, cy: geo.cy } : null,
        };
      })
      .filter((s) => s.code && (s.total > 0 || s.opens > 0 || s.watches > 0))
      .sort(
        (a, b) =>
          b.total - a.total || b.opens - a.opens || b.watches - a.watches
      );

  // Today's live subdivision rows (v3.1).
  const liveSubdivisionRows: LiveSubdivisionDisplay[] =
    liveActive && live
      ? normalizeSubdivisionRows(live.subdivisions ?? [])
      : [];
  // ALL-TIME opens per place (Oct 27, 2026 — Phase 2.5). The API's
  // per-place rows are today's (and each history day's); the richest
  // lifetime figure the payload carries is the sum of a place's
  // opens across every day in the history (the store's own lifetime
  // subdivision subtotals are not exposed per-place in the public
  // view, and countries keep no separate lifetime geo total). The
  // history includes today, so these sums are true all-time opens
  // within the kept record. Fixture/snapshot payloads carry no
  // history — the getters then fall back to the row's own opens.
  const lifetimeOpensByCountry = new Map<string, number>();
  const lifetimeOpensBySubdivision = new Map<string, number>();
  if (liveActive && live?.history) {
    for (const d of live.history) {
      for (const c of d.countries ?? []) {
        const code = (c.code || "").toUpperCase();
        if (code) lifetimeOpensByCountry.set(code, (lifetimeOpensByCountry.get(code) ?? 0) + (c.opens ?? 0));
      }
      for (const s of d.subdivisions ?? []) {
        const code = (s.code || "").toUpperCase();
        if (code) lifetimeOpensBySubdivision.set(code, (lifetimeOpensBySubdivision.get(code) ?? 0) + (s.opens ?? 0));
      }
    }
  }
  const allTimeOpensOf = (c: HbCountryRow): number =>
    Math.max(c.opens, lifetimeOpensByCountry.get(c.code) ?? 0);
  const allTimeOpensOfSubdivision = (s: HbCountryRow): number =>
    Math.max(s.opens, lifetimeOpensBySubdivision.get(s.code) ?? 0);
  // ALL-TIME whole-Bible completions per place (Dec 20, 2026) —
  // the Bible crown's raw material, gathered exactly as the
  // lifetime opens above are: the sum of a place's `bibles`
  // counts across every day in the history (the history
  // includes today, so these sums are true all-time completions
  // within the kept record). A bible beat increments BOTH its
  // country row and its subdivision row, so the country sums
  // and the subdivision sums are two views of the same
  // completions, never added together — bibleCrownPlaces()
  // holds the counting honesty. Subdivision names and parent
  // countries are remembered from whichever day's row carried
  // them (today's live rows win). Fixture/snapshot payloads
  // carry no history — the crown then stands nowhere, which is
  // honest: the honor lives in the live record.
  const lifetimeBiblesByCountry = new Map<string, number>();
  const lifetimeBiblesBySubdivision = new Map<string, number>();
  const subdivisionMeta = new Map<string, { name: string; country: string }>();
  if (liveActive && live?.history) {
    for (const d of live.history) {
      for (const c of d.countries ?? []) {
        const code = (c.code || "").toUpperCase();
        if (code) lifetimeBiblesByCountry.set(code, (lifetimeBiblesByCountry.get(code) ?? 0) + (c.bibles ?? 0));
      }
      for (const s of d.subdivisions ?? []) {
        const code = (s.code || "").toUpperCase();
        if (!code) continue;
        lifetimeBiblesBySubdivision.set(code, (lifetimeBiblesBySubdivision.get(code) ?? 0) + (s.bibles ?? 0));
        if (!subdivisionMeta.has(code)) {
          subdivisionMeta.set(code, {
            name: s.name || code,
            country: (s.country || code.split("-")[0] || "").toUpperCase(),
          });
        }
      }
    }
    for (const s of liveSubdivisionRows) {
      subdivisionMeta.set(s.code, { name: s.name, country: s.country });
    }
  }
  // THE BIBLE CROWN (Dec 20, 2026) — the places that wear the
  // crown of the whole Bible finished: the decision itself —
  // the naming from the first all-time completion (Jason's
  // ruling, Dec 20, 2026), the country roll-up, most
  // completions first — is bibleCrownPlaces() in
  // lib/heartbeat-display.ts; here it
  // settles to the named places for the line at the map's head
  // and the set of codes that wear the mark on the disc.
  const bibleCrownNamed = bibleCrownPlaces(
    [...lifetimeBiblesByCountry.entries()].map(([code, biblesAllTime]) => ({
      code,
      name: regionName(code),
      biblesAllTime,
    })),
    [...lifetimeBiblesBySubdivision.entries()].map(([code, biblesAllTime]) => ({
      code,
      name: subdivisionMeta.get(code)?.name ?? code,
      country: subdivisionMeta.get(code)?.country ?? code.split("-")[0] ?? "",
      biblesAllTime,
    }))
  );
  const bibleCrownSet = new Set(bibleCrownNamed.map((p) => p.code));
  // The crown's seats on the disc, resolved against the vendored
  // geography directly (the knocking/answered pattern), NOT
  // against the shown day's rows: the crown is not a day honor,
  // so a crowned place wears its mark even on a day it reads
  // nothing. A US state's crown rides the panel-seated heart
  // when today's rows carry one, the vendored heart otherwise.
  const bibleCrownMarks: { code: string; name: string; cx: number; cy: number }[] = [];
  for (const p of bibleCrownNamed) {
    if (p.code.includes("-")) {
      const geo = world.subdivisions?.[p.code] ?? null;
      if (!geo) continue;
      const heart = liveSubdivisionRows.find((r) => r.code === p.code)?.heart ?? {
        cx: geo.cx,
        cy: geo.cy,
      };
      bibleCrownMarks.push({ code: p.code, name: p.name, cx: heart.cx, cy: heart.cy });
    } else {
      const geo = world.countries[p.code] ?? null;
      const extra = geo ? null : world.extraCentroids?.[p.code] ?? null;
      const cx = geo?.cx ?? extra?.cx;
      const cy = geo?.cy ?? extra?.cy;
      if (cx === undefined || cy === undefined) continue;
      bibleCrownMarks.push({ code: p.code, name: p.name, cx, cy });
    }
  }
  // The day words below speak for the SHOWN day (see day browsing):
  // at the live default `shownWhen` is "today" and every phrase is
  // word-for-word what it has always been; while browsing a past
  // day the same phrases name that day instead.
  const subdivisionPhrase = (s: HbCountryRow) =>
    `${s.name} — ${fmt(s.total)} ${s.total === 1 ? "chapter" : "chapters"} ${shownWhen}`;
  // The honest phrase for an EMBER country (v3.1.1): reading is
  // recorded across it, but it is NOT lit — its divisions are.
  const emberPhrase = (c: HbCountryRow) =>
    `${c.name} — reading recorded across the country ${shownDayWord}; divisions lit where recorded`;
  // The honest phrases for an OPENS-ONLY place (Oct 27, 2026):
  // the app was opened there — a knock on the door — and the
  // place rests as a faint ember. It is never described as lit,
  // and never in chapters: opens are named as opens.
  const openPhrase = (c: HbCountryRow) => {
    const n = allTimeOpensOf(c);
    return `${c.name} — the app was opened here ${shownWhen}; ${fmt(n)} ${n === 1 ? "visit" : "visits"} in all — it rests as a faint ember, glowing a little brighter with visits, its rim brightening too, until the Word is read or heard`;
  };
  const subdivisionOpenPhrase = (s: HbCountryRow) => {
    const n = allTimeOpensOfSubdivision(s);
    return `${s.name} — the app was opened here ${shownWhen}; ${fmt(n)} ${n === 1 ? "visit" : "visits"} in all — it rests as a faint ember, glowing a little brighter with visits, its rim brightening too`;
  };
  // (Subdivision rows are grouped under their country further
  // down, from the SHOWN set — see shownSubdivisionGroups beside
  // the day browsing — so the list below the map can follow the
  // day the map is showing.)
  const subdivisionGroupLabel = (country: string) =>
    country === "US"
      ? "United States — by state"
      : `${regionName(country)} — by region`;

  // Calendar helpers — day keys are the record's own "YYYY-MM-DD"
  // strings, stepped in UTC so a step is always exactly one day.
  // (Defined here, ahead of both day browsing and "The Vine Is
  // Growing" below, which share them.)
  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const WEEKDAYS_FULL = [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday",
    "Friday", "Saturday",
  ];
  const dayKeyToUTC = (iso: string) => {
    const [y, m, d] = iso.split("-").map((n) => parseInt(n, 10));
    return Date.UTC(y || 1970, (m || 1) - 1, d || 1);
  };
  const utcToDayKey = (t: number) => {
    const dt = new Date(t);
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
  };
  const weekdayOf = (iso: string) =>
    WEEKDAYS[new Date(dayKeyToUTC(iso)).getUTCDay()] ?? "";
  const weekdayFullOf = (iso: string) =>
    WEEKDAYS_FULL[new Date(dayKeyToUTC(iso)).getUTCDay()] ?? "";
  const dayOfMonth = (iso: string) => parseInt(iso.split("-")[2] ?? "", 10) || "";

  // ── Day browsing (Oct 24, 2026) ────────────────────────────────
  // The live payload's history already carries every day's counts
  // AND that day's place rows, in the same shapes as today's. The
  // browsable range is the whole live record — its first day
  // through today. A day inside the range with no stored row is an
  // honest zero day (the record has them, e.g. Oct 19, 2026): it
  // renders at rest with its true zero counts, never dressed in
  // today's lights.
  const historyAsc: LiveDay[] =
    liveActive && live?.history
      ? [...live.history].sort((a, b) =>
          a.date < b.date ? -1 : a.date > b.date ? 1 : 0
        )
      : [];
  const historyByDate = new Map<string, LiveDay>(
    historyAsc.map((d) => [d.date, d])
  );
  const recordStart = historyAsc[0]?.date ?? null;
  const browsingAvailable = Boolean(
    liveActive && live && recordStart && recordStart < live.today.date
  );
  // The day on the map: today's date at the live default, else the
  // stepped-to past day, held inside the record's range.
  const shownDate =
    selectedDate &&
    recordStart &&
    live &&
    selectedDate >= recordStart &&
    selectedDate < live.today.date
      ? selectedDate
      : live?.today.date ?? today.date;
  const browsing = Boolean(live && shownDate !== live.today.date);
  const browsedRaw = browsing ? historyByDate.get(shownDate) : undefined;
  interface ShownDay {
    date: string;
    chaptersRead: number;
    chaptersHeard: number;
    booksFinished: number;
    countries: HbCountryRow[];
    subdivisions: LiveSubdivisionDisplay[];
  }
  const browsedDay: ShownDay | null = browsing
    ? {
        date: shownDate,
        chaptersRead: browsedRaw?.chaptersRead ?? 0,
        chaptersHeard: browsedRaw?.chaptersHeard ?? 0,
        booksFinished: browsedRaw?.booksFinished ?? 0,
        countries: normalizeCountryRows(browsedRaw?.countries ?? []),
        subdivisions: normalizeSubdivisionRows(browsedRaw?.subdivisions ?? []),
      }
    : null;
  const shownCount = browsedDay
    ? browsedDay.chaptersRead + browsedDay.chaptersHeard
    : todayCount;
  const shownBooks = browsedDay
    ? browsedDay.booksFinished
    : (today.booksFinished ?? 0);
  const canStepBack = Boolean(
    browsingAvailable && recordStart && shownDate > recordStart
  );
  const canStepForward = Boolean(
    browsingAvailable && live && shownDate < live.today.date
  );
  const stepDay = (delta: number) => {
    if (!live || !recordStart) return;
    const next = utcToDayKey(dayKeyToUTC(shownDate) + delta * 86_400_000);
    if (next < recordStart) return;
    // Stepping forward onto today returns to the live default, so
    // the map resumes its ordinary today behavior exactly.
    if (next >= live.today.date) setSelectedDate(null);
    else setSelectedDate(next);
  };
  // The day words the map's phrases speak — "today" at the live
  // default, the browsed date itself while stepping back.
  const shownWhen = browsedDay ? `on ${longDate(browsedDay.date)}` : "today";
  const shownDayWord = browsedDay ? "that day" : "today";

  // ── Day deep-link (Oct 30, 2026) ─────────────────────────────
  // A shared link may name the day — ?day=YYYY-MM-DD — so a story
  // can open the map as it stood that night (the California
  // kindling post points at 2026-10-29). Read once, client-side,
  // when the live record first arrives: a real past day inside
  // the record enters day browsing exactly as if the reader had
  // stepped back to it — same rows, same counts, same Today
  // button home. A malformed, future, pre-record, or same-day
  // value is ignored silently; with no param, nothing changes.
  // (window.location read, after GrandmaReset's house pattern —
  // no router state, no SSR, so the ordinary visit is untouched.)
  const dayLinkApplied = useRef(false);
  useEffect(() => {
    if (dayLinkApplied.current || fixture) return;
    if (!liveActive || !live || !recordStart) return;
    dayLinkApplied.current = true;
    let day: string | null = null;
    try {
      day = new URLSearchParams(window.location.search).get("day");
    } catch {
      day = null;
    }
    if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
    // A real calendar day, not just the shape of one: a date like
    // 2026-02-31 rolls forward when parsed and fails the round trip.
    if (utcToDayKey(dayKeyToUTC(day)) !== day) return;
    if (day < recordStart || day >= live.today.date) return;
    // Syncing one piece of state from the address bar, once, when
    // the record it must be checked against has arrived.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedDate(day);
  }, [live, liveActive, recordStart, fixture]);

  // Snapshot country rows — the daily record, with its own labeled
  // window. Normalized once; the garland below always speaks for them.
  const snapRows: HbCountryRow[] = hb.countries
    .map((c) => {
      const read = c.read ?? c.chaptersRead ?? 0;
      const heard = c.heard ?? 0;
      return {
        code: (c.code || "").toUpperCase(),
        name: c.name,
        read,
        heard,
        total: read + heard,
        // The daily record predates the open beat — its rows are
        // chapters only, so opens stands at zero here. It likewise
        // predates the watch beat — watches stands at zero too.
        opens: 0,
        watches: 0,
      };
    })
    .filter((c) => c.name && c.total > 0)
    .sort((a, b) => b.total - a.total);

  // The map carries ONE country set at a time so its meaning is never
  // blurred: today's live silhouettes while the live count is flowing,
  // otherwise the daily record's. While day browsing, the shown set
  // is the stepped-to day's own rows from the live history — never
  // today's, never the snapshot's. Every set is always named in text.
  const mapSource: "live" | "snapshot" | "history" = browsedDay
    ? "history"
    : liveActive && liveRows.length > 0
      ? "live"
      : "snapshot";
  const mapRows = (
    browsedDay
      ? browsedDay.countries
      : mapSource === "live"
        ? liveRows
        : snapRows
  )
    .map(toMapCountry)
    .filter((c) => c.geo || c.centroid);
  const mapPhrase = (c: HbCountryRow) =>
    mapSource === "snapshot"
      ? `${c.name} — ${fmt(c.total)} ${c.total === 1 ? "chapter" : "chapters"}${windowLabel ? ` ${windowLabel}` : ""}`
      : `${c.name} — ${fmt(c.total)} ${c.total === 1 ? "chapter" : "chapters"} ${shownWhen}`;

  const garlandPhrase = (c: HbCountryRow) =>
    `${fmt(c.total)} ${c.total === 1 ? "chapter" : "chapters"}${windowLabel ? ` ${windowLabel}` : ""}`;

  // v3.1.1 — finest geography wins the light, decided against the
  // SHOWN set: subdivision rows belong to the live sets only —
  // today's, or the browsed day's (the snapshot carries none), so
  // in snapshot mode every country keeps its full v3 light.
  const shownSubdivisions = browsedDay
    ? browsedDay.subdivisions
    : mapSource === "live"
      ? liveSubdivisionRows
      : [];
  // THE DAY TOLD AS A SENTENCE (Jason, Oct 31, 2026 — the first of
  // three tellings he crowned together): the caption under the disc
  // learns to say how many PLACES the shown day's chapters were
  // opened in, counted exactly as the growth record counts places
  // (growthPlaces): every country and every subdivision standing
  // in the shown day with chapters or opens.
  const shownPlaces = (() => {
    const seen = new Set<string>();
    const cs = browsedDay
      ? browsedDay.countries
      : mapSource === "live"
        ? liveRows
        : snapRows;
    for (const c of cs) if (c.total > 0 || (c.opens ?? 0) > 0) seen.add(c.code);
    for (const s of shownSubdivisions)
      if (s.total > 0 || (s.opens ?? 0) > 0) seen.add(s.code);
    return seen.size;
  })();
  // THE GOLDEN SCROLL (Nov 3, 2026) — decided against the SHOWN
  // set, from the same rows Telling 1 counts its places from:
  // today's live rows at the default, the browsed day's while
  // stepping back. (In the resting snapshot fallback the rows
  // carry no per-place books, so the scroll simply never
  // stands there.) The decision itself — threshold, the
  // most-specific-place rule, most books first — is
  // goldenScrollPlaces() in lib/heartbeat-display.ts.
  const scrollPlaces = goldenScrollPlaces(
    browsedDay
      ? browsedDay.countries
      : mapSource === "live"
        ? liveRows
        : snapRows,
    shownSubdivisions
  );
  // THE WATCH HONOR (Nov 4, 2026) — decided against the SHOWN
  // set from the very rows the scroll reads, so the two day
  // honors always grade the same day: ten or more watches in
  // the shown day earns the blue play badge. The decision
  // itself — threshold, the most-specific-place rule, most
  // watches first — is watchHonorPlaces() in
  // lib/heartbeat-display.ts; here it settles to the set of
  // row codes that wear the badge (subdivision codes carry
  // their country inside them, so one set serves both row
  // kinds and a code can never collide across them).
  const watchHonorSet = new Set(
    watchHonorPlaces(
      browsedDay
        ? browsedDay.countries
        : mapSource === "live"
          ? liveRows
          : snapRows,
      shownSubdivisions
    ).map((p) => p.code)
  );
  const watchHonorOn = (code: string) => watchHonorSet.has(code);
  const anyWatchHonor = watchHonorSet.size > 0;
  // THE WHOLE-EARTH GLOW (Nov 4, 2026) — unsaid, the deep
  // family's summit: when the SHOWN day's visits across
  // the whole world reach a thousand, the disc wears a
  // soft outer glow at its own edge. Decided by
  // worldGlowOn() over the same shown country rows the
  // scroll and the honor read — COUNTRY rows only, whose
  // opens already carry their subdivisions' visits, so
  // the sum is the day's own total and nothing counts
  // twice. No text names it anywhere; the disc's svg
  // below simply wears the covenant bow on its rim
  // (WorldGlowRimMark, drawn last in the disc).
  const worldGlow = worldGlowOn(
    browsedDay
      ? browsedDay.countries
      : mapSource === "live"
        ? liveRows
        : snapRows
  );
  const modeOf = (code: string) => lightModeForCountry(shownSubdivisions, code);
  // The light tiers (Oct 27, 2026): "full" and "ember" are the
  // chapter tiers exactly as v3.1.1 settled them. "open" wears the
  // ember treatment — the same faint, steady fill, no glow layer,
  // no breathing, no heart — for a place whose shown activity is
  // OPENS ONLY. Any chapter at all outranks the opens: where the
  // Word was read or heard, the full light wins, exactly as now.
  // A place with NO chapters at all wears the ember treatment,
  // whatever its activity — opens (Oct 27, 2026) or watches alone
  // (Oct 29, 2026: a watch is not the Word read or heard, so a
  // watches-only place must never wear the full light; it rests
  // as an ember and carries its blue inner trace inside it).
  const tierOf = (c: HbCountryRow): "full" | "ember" | "open" =>
    c.total === 0 ? "open" : modeOf(c.code);
  const subsOf = (code: string) =>
    subdivisionsOfCountry(shownSubdivisions, code);
  const anyEmber = mapRows.some((c) => tierOf(c) !== "full");

  // THE PRAYER LIGHT (Nov 2, 2026 — Jason's crown, the night
  // the app's link was carried by hand to Bacong Believers
  // Church in the Philippines): a standing candle for a
  // place being prayed for BEFORE the Word has been opened
  // there. It is NOT activity data — no row stands behind
  // it, and it renders though the Philippines has never
  // recorded a beat — so it is decided here, from the same
  // record the map already consumes (today's rows, the live
  // history, the checked-in snapshot; no new data), under
  // two laws:
  //   (1) THE GIVE-WAY: the moment the Philippines records
  //       chapter activity ANYWHERE in that record, the
  //       candle goes out for good (phEverActive) — the
  //       real marks take over, exactly as they do for any
  //       neighbor. Opens and watches never answer it:
  //       countryChaptersRecorded reads read/heard only.
  //   (2) THE ANSWERED DAY: on the FIRST day of that
  //       activity — active in today's rows, never active
  //       before today — the candle gives way for that day
  //       to the small answered ring at the Philippines'
  //       heart, and its name joins the answered line at
  //       the map's head (prayerAnsweredToday; the big
  //       radiant sign it wore until Dec 1, 2026 is
  //       retired — see AnsweredHomeMark); from the next
  //       day the Philippines wears the ordinary marks
  //       alone.
  // Both signs belong to the live default: while day
  // browsing neither renders (the answered mark reads
  // today's rows; the candle is a present-tense sign), the
  // same discipline the ivory ring keeps. The candle also
  // waits for the first fetch to settle, so a resting first
  // paint never shows it an instant before the live record
  // corrects it — the truth gate's own caution.
  const phGeo = world.countries["PH"] ?? null;
  const phActiveToday =
    !browsedDay && countryChaptersRecorded(liveRows, "PH");
  const phActiveBeforeToday =
    countryChaptersRecorded(snapRows, "PH") ||
    (live
      ? historyAsc.some(
          (d) =>
            d.date < live.today.date &&
            countryChaptersRecorded(d.countries ?? [], "PH")
        )
      : false);
  const phEverActive =
    phActiveBeforeToday ||
    phActiveToday ||
    (live
      ? historyAsc.some((d) =>
          countryChaptersRecorded(d.countries ?? [], "PH")
        )
      : false);
  const prayerLightOn = settled && !browsedDay && !phEverActive;
  const prayerAnsweredToday = phActiveToday && !phActiveBeforeToday;
  const prayerLightTitle =
    "Philippines — a warm, candle-like light: praying for you — we are praying the Word will be opened here";
  const prayerAnsweredTitle =
    "Philippines — a small gold ring at its light: prayer answered — the Word was opened here today, after prayer";

  // THE PRAYER FAMILY, GENERALIZED (Nov 5, 2026 — Jason's
  // word; the design notes stand at the top of this file).
  // Three rules, all read off the record the map already
  // consumes — today's rows, the live history, the
  // vendored geography; no new data:
  //   (1) KNOCKING HANDS: a place — country or
  //       subdivision — that has OPENED in the record but
  //       never recorded a chapter wears the small
  //       praying hands at its heart. Opens are summed
  //       across the record exactly as the opens-only
  //       ember sums them (allTimeOpensOf and its
  //       subdivision twin); chapters are judged across
  //       the whole record, so a place that read once,
  //       on any day, never wears hands again.
  //   (2) THE ANSWERED DAY, FOR EVERY PRAYED-FOR PLACE:
  //       on the first day such a place records chapter
  //       activity — active in today's rows, never
  //       active on any earlier day of the record — it
  //       wears the small answered ring at its own heart
  //       for that day, and its name joins the answered
  //       line at the map's head. (Until Dec 1, 2026 it
  //       wore the raised answered sun; Jason retired
  //       the sun that day — see AnsweredHomeMark.)
  //   (3) THE CHOSEN PLACE: Sudan (CHOSEN_PRAYER_CODE) —
  //       never clicked, at war, in famine — wears the
  //       full candle until the Word is first opened
  //       there; that day it wears the raised sun.
  // The Philippines keeps its own decision block above:
  // its candle and its answered day are untouched, and
  // it is excluded from every list below. All of these
  // signs belong to the live default, like the candle —
  // while day browsing, none of them render.
  const CHOSEN_PRAYER_CODE = "SD";
  interface PrayerPlace {
    code: string;
    name: string;
    d: string;
    cx: number;
    cy: number;
  }
  const rowChapters = (r: {
    read?: number;
    heard?: number;
    total?: number;
  }): number => (r.read ?? 0) + (r.heard ?? 0) || (r.total ?? 0);
  const anyChaptersIn = (
    rows: readonly {
      code: string;
      read?: number;
      heard?: number;
      total?: number;
    }[],
    code: string
  ): boolean =>
    rows.some(
      (r) => (r.code || "").toUpperCase() === code && rowChapters(r) > 0
    );
  const everChaptersCountry = (code: string): boolean =>
    Boolean(live) &&
    historyAsc.some((d) => anyChaptersIn(d.countries ?? [], code));
  const everChaptersSub = (code: string): boolean =>
    Boolean(live) &&
    historyAsc.some((d) => anyChaptersIn(d.subdivisions ?? [], code));
  const chaptersBeforeTodayCountry = (code: string): boolean =>
    Boolean(live) &&
    historyAsc.some(
      (d) =>
        live !== null &&
        d.date < live.today.date &&
        anyChaptersIn(d.countries ?? [], code)
    );
  const chaptersBeforeTodaySub = (code: string): boolean =>
    Boolean(live) &&
    historyAsc.some(
      (d) =>
        live !== null &&
        d.date < live.today.date &&
        anyChaptersIn(d.subdivisions ?? [], code)
    );
  const everOpenedCountry = (code: string): boolean => {
    const row = liveRows.find((r) => r.code === code);
    if (row && allTimeOpensOf(row) > 0) return true;
    return (
      Boolean(live) &&
      historyAsc.some((d) =>
        (d.countries ?? []).some(
          (c) => (c.code || "").toUpperCase() === code && (c.opens ?? 0) > 0
        )
      )
    );
  };
  const everOpenedSub = (code: string): boolean => {
    const row = liveSubdivisionRows.find((r) => r.code === code);
    if (row && allTimeOpensOfSubdivision(row) > 0) return true;
    return (
      Boolean(live) &&
      historyAsc.some((d) =>
        (d.subdivisions ?? []).some(
          (c) => (c.code || "").toUpperCase() === code && (c.opens ?? 0) > 0
        )
      )
    );
  };
  // OPENED BEFORE TODAY (Nov 5, 2026, late — Jason's ruling):
  // the prayer must have STOOD before the answer came. A place
  // counts as prayed-for only if it opened on an EARLIER day —
  // the knocking hands stood there on a previous day — before
  // its first chapter day. A place whose very first open and
  // very first chapter land on the SAME day was never prayed
  // for first, so the answered sun must not claim it (Arizona
  // and Pennsylvania read their first chapters the day they
  // first opened, and tonight's widened rule wrongly raised
  // suns over both — Jason caught it: "it is misrepresenting").
  const openedBeforeTodayCountry = (code: string): boolean =>
    Boolean(live) &&
    historyAsc.some(
      (d) =>
        live !== null &&
        d.date < live.today.date &&
        (d.countries ?? []).some(
          (c) => (c.code || "").toUpperCase() === code && (c.opens ?? 0) > 0
        )
    );
  const openedBeforeTodaySub = (code: string): boolean =>
    Boolean(live) &&
    historyAsc.some(
      (d) =>
        live !== null &&
        d.date < live.today.date &&
        (d.subdivisions ?? []).some(
          (c) => (c.code || "").toUpperCase() === code && (c.opens ?? 0) > 0
        )
    );
  const prayerSignsLive = settled && !browsedDay && Boolean(live);
  const knockingCountries: PrayerPlace[] = [];
  const knockingSubs: PrayerPlace[] = [];
  const answeredPlaces: PrayerPlace[] = [];
  if (prayerSignsLive) {
    const countryCodes = new Set<string>();
    for (const r of liveRows) countryCodes.add(r.code);
    for (const d of historyAsc)
      for (const c of d.countries ?? []) {
        const cd = (c.code || "").toUpperCase();
        if (cd) countryCodes.add(cd);
      }
    for (const code of countryCodes) {
      if (code === "PH" || code === CHOSEN_PRAYER_CODE) continue;
      if (!everOpenedCountry(code)) continue;
      if (everChaptersCountry(code)) continue;
      const geo = world.countries[code] ?? null;
      const extra = geo ? null : world.extraCentroids?.[code] ?? null;
      const cx = geo?.cx ?? extra?.cx;
      const cy = geo?.cy ?? extra?.cy;
      if (cx === undefined || cy === undefined) continue;
      knockingCountries.push({
        code,
        name:
          liveRows.find((r) => r.code === code)?.name ?? geo?.name ?? code,
        d: geo?.path ?? "",
        cx,
        cy,
      });
    }
    const subCodes = new Set<string>();
    for (const r of liveSubdivisionRows) subCodes.add(r.code);
    for (const d of historyAsc)
      for (const s of d.subdivisions ?? []) {
        const cd = (s.code || "").toUpperCase();
        if (cd) subCodes.add(cd);
      }
    for (const code of subCodes) {
      if (!everOpenedSub(code)) continue;
      if (everChaptersSub(code)) continue;
      const geo = world.subdivisions?.[code] ?? null;
      if (!geo) continue;
      knockingSubs.push({
        code,
        name:
          liveSubdivisionRows.find((r) => r.code === code)?.name ??
          geo.name,
        d: geo.path,
        // the disc heart for a US state rides the row's own
        // heart field — the panel's seat (Nov 5, 2026).
        ...(liveSubdivisionRows.find((r) => r.code === code)?.heart ?? {
          cx: geo.cx,
          cy: geo.cy,
        }),
      });
    }
    for (const r of liveRows) {
      if (r.code === "PH" || r.code === CHOSEN_PRAYER_CODE) continue;
      if (rowChapters(r) <= 0) continue;
      if (chaptersBeforeTodayCountry(r.code)) continue;
      if (!openedBeforeTodayCountry(r.code)) continue;
      const geo = world.countries[r.code] ?? null;
      const extra = geo ? null : world.extraCentroids?.[r.code] ?? null;
      const cx = geo?.cx ?? extra?.cx;
      const cy = geo?.cy ?? extra?.cy;
      if (cx === undefined || cy === undefined) continue;
      answeredPlaces.push({
        code: r.code,
        name: r.name,
        d: geo?.path ?? "",
        cx,
        cy,
      });
    }
    for (const r of liveSubdivisionRows) {
      if (rowChapters(r) <= 0) continue;
      if (chaptersBeforeTodaySub(r.code)) continue;
      if (!openedBeforeTodaySub(r.code)) continue;
      const geo = world.subdivisions?.[r.code] ?? null;
      if (!geo) continue;
      answeredPlaces.push({
        code: r.code,
        name: r.name,
        d: geo.path,
        ...(r.heart ?? { cx: geo.cx, cy: geo.cy }),
      });
    }
  }
  const chosenGeo = world.countries[CHOSEN_PRAYER_CODE] ?? null;
  const chosenEverActive = everChaptersCountry(CHOSEN_PRAYER_CODE);
  const chosenAnsweredToday =
    prayerSignsLive &&
    anyChaptersIn(liveRows, CHOSEN_PRAYER_CODE) &&
    !chaptersBeforeTodayCountry(CHOSEN_PRAYER_CODE);
  const chosenCandleOn =
    prayerSignsLive && Boolean(chosenGeo) && !chosenEverActive;
  // prayerHandsTitle went with the hands rendering, removed
  // Nov 12, 2026 (Jason's ruling) — see the removal notes at
  // the disc, the closer-look panel, and the legend.
  const answeredPlaceTitle = (name: string) =>
    `${name} — a small gold ring at its light: prayer answered — the Word was opened here today, after prayer`;
  const chosenPrayerTitle =
    "Sudan — a warm, candle-like light: praying for you — a place at war, chosen for prayer before the Word has been opened here; we are praying it will be";
  const chosenAnsweredTitle =
    "Sudan — a small gold ring at its light: prayer answered — the Word was opened here today, after prayer";

  // THE ANSWERED LINE (Dec 1, 2026 — Jason's settled
  // ruling, the day the lift and the raised suns retired):
  // the answered day's testimony is carried in WORDS at
  // the top of the map, not in marks over the land — one
  // quiet line at the map's head naming the day's answered
  // set, with one sunburst at its left as its emblem. The
  // set is the map's own answered logic, unchanged: the
  // Philippines on its answered day, every place in
  // answeredPlaces (opened on an earlier day, first
  // chapters today), and the chosen place on its day. The
  // names stand in that order — the Philippines first, as
  // the family's first answered prayer — and when the set
  // is empty, no line renders at all. The places themselves
  // keep only the small answered ring at their own hearts
  // (AnsweredHomeMark); every light on the disc rests at
  // its true home, as the map stood before the lift.
  const answeredNames: string[] = [];
  if (prayerAnsweredToday) answeredNames.push("Philippines");
  for (const p of answeredPlaces) answeredNames.push(p.name);
  if (chosenAnsweredToday) answeredNames.push("Sudan");

  // THE GOLD RING (Oct 28, 2026) — decided against the SHOWN
  // set, but the sign belongs to TODAY: haloDate is today's date
  // only at the live default, so while day browsing no ring is
  // worn (a past day keeps its own lights, and the ring is a
  // one-day sign). The decisions themselves are the pure
  // functions in lib/heartbeat-display.ts.
  const haloDate = !browsedDay && liveActive && live ? live.today.date : null;
  const subHaloOn = (s: LiveSubdivisionDisplay) => bookHaloOn(s, haloDate);
  const countryHaloOn = (c: HbCountryRow) =>
    countryBookHaloOn(c, shownSubdivisions, haloDate);
  const anyHalo =
    mapRows.some((c) => countryHaloOn(c)) ||
    shownSubdivisions.some((s) => subHaloOn(s));
  const haloTitle = (name: string) =>
    `${name} — a green ring: book finished here today`;
  // THE HUNDREDFOLD (Oct 30, 2026) — decided against the SHOWN
  // set on the rows themselves: each shown row IS its day's
  // row, so the gold ring is true at the live default and for
  // a browsed day alike (the ?day= record shows a past day's
  // ring too). No date gate — hundredfold() in
  // lib/heartbeat-display.ts reads the row's own total, and a
  // country's ring ENCOMPASSES it when one of its subdivisions
  // bears the ring (Jason's re-ruling, late Oct 31, 2026 —
  // the ring no longer steps back).
  const subHundredfoldOn = (s: LiveSubdivisionDisplay) => hundredfold(s);
  const countryHundredfoldSignOn = (c: HbCountryRow) =>
    countryHundredfoldOn(c, shownSubdivisions);
  const usCountryRow = mapRows.find((c) => c.code === "US");
  const anyHundredfold =
    mapRows.some((c) => countryHundredfoldSignOn(c)) ||
    shownSubdivisions.some((s) => subHundredfoldOn(s));
  const hundredfoldTitle = (name: string) =>
    `${name} — a gold ring: the hundredfold — a hundred chapters read or heard here ${shownWhen}`;
  // THE TWOFOLD (Dec 1, 2026) — the hundredfold, twice:
  // decided on the shown rows exactly as its brother is
  // (twofold() in lib/heartbeat-display.ts reads the row's
  // own total), and a country's second ring ENCOMPASSES it
  // when one of its subdivisions bears the twofold, as the
  // first ring does (countryTwofoldOn). No date gate.
  const subTwofoldOn = (s: LiveSubdivisionDisplay) => twofold(s);
  const countryTwofoldSignOn = (c: HbCountryRow) =>
    countryTwofoldOn(c, shownSubdivisions);
  const anyTwofold =
    mapRows.some((c) => countryTwofoldSignOn(c)) ||
    shownSubdivisions.some((s) => subTwofoldOn(s));
  const twofoldTitle = (name: string) =>
    `${name} — a second gold ring: two hundred chapters read or heard here ${shownWhen}`;
  // STILL KNOCKING (Oct 30, 2026) — decided against the SHOWN
  // set on the rows themselves, like the hundredfold: each
  // shown row IS its day's row, so the purple glow is true at
  // the live default and for a browsed day alike. No date
  // gate — stillKnocking() in lib/heartbeat-display.ts reads
  // the row's own opens, visits only, in any chapter state.
  // STATE BY STATE (Jason's correction, the mark's first
  // night): the glow belongs to places — a state on its own
  // hundred, or a country with no subdivisions in the record
  // on its own — and a divided country's SUMMED visits never
  // earn it: countryStillKnockingOn refuses any country the
  // shown set divides. (The rings keep their step-back; the
  // stricter rule is this glow's alone.)
  const subStillKnockingOn = (s: LiveSubdivisionDisplay) => stillKnocking(s);
  const countryStillKnockingSignOn = (c: HbCountryRow) =>
    countryStillKnockingOn(c, shownSubdivisions);
  // THE UNSAID DEEP TIER (Oct 30, 2026, later still;
  // re-ruled Nov 4, 2026): a divided country whose shown
  // day brought TWO HUNDRED or more visits in all wears a
  // deep purple glow on the disc — the one country-level
  // form the correction left standing, at twice the count
  // (a thousand, at ten times the count, when first
  // ruled). It feeds NO voice: anyStillKnocking below is
  // untouched by it, and no title, clause, chip, legend
  // row, or caption reads this decision. Rendered only,
  // exactly as Jason ruled it.
  const countryStillKnockingDeepSignOn = (c: HbCountryRow) =>
    countryStillKnockingDeepOn(c, shownSubdivisions);
  const anyStillKnocking =
    mapRows.some((c) => countryStillKnockingSignOn(c)) ||
    shownSubdivisions.some((s) => subStillKnockingOn(s));
  const stillKnockingTitle = (name: string) =>
    `${name} — a purple glow: still knocking — a hundred visits here ${shownWhen}`;
  // The per-row voice of the purple glow, in kindledClause's
  // own shape. Visits are its whole substance, so unlike the
  // ring clauses it can speak anywhere — an opens-only place
  // carries it too.
  const stillKnockingClause = (r: HbCountryRow): string =>
    stillKnocking(r)
      ? ` — still knocking: a hundred or more visits ${shownWhen}`
      : "";
  // The country voice of the same clause follows the SIGN,
  // not the raw row (state by state, Oct 30, 2026): a
  // divided country never speaks it on its summed visits —
  // its states speak for themselves, through the clause
  // above on their own rows.
  const countryStillKnockingClause = (c: HbCountryRow): string =>
    countryStillKnockingSignOn(c)
      ? ` — still knocking: a hundred or more visits ${shownWhen}`
      : "";
  // The aria voice of the purple glow, in hundredfoldClause's
  // own shape: the places within this country that wear it in
  // the shown day, named plainly.
  const knockingClause = (c: HbCountryRow): string => {
    const names: string[] = [];
    if (countryStillKnockingSignOn(c)) names.push(c.name);
    for (const s of subsOf(c.code))
      if (subStillKnockingOn(s)) names.push(s.name);
    return names.length
      ? `; a purple glow marks ${names.join(" and ")} — still knocking: a hundred visits there ${shownWhen}`
      : "";
  };
  // The aria voice of the ivory ring: the places within this
  // country that wear it today, named plainly. (In the opens-only
  // branch of describeCountry it can never speak — a ring needs
  // chapters, and an opens-only country has none, its
  // subdivisions included, since their chapters count in its
  // total too.)
  const ringClause = (c: HbCountryRow): string => {
    const names: string[] = [];
    if (countryHaloOn(c)) names.push(c.name);
    for (const s of subsOf(c.code)) if (subHaloOn(s)) names.push(s.name);
    return names.length
      ? `; a green ring marks ${names.join(" and ")} — book finished there today`
      : "";
  };
  // The aria voice of the gold ring, in ringClause's own shape:
  // the places within this country that wear it in the shown
  // day, named plainly. (In the opens-only branch of
  // describeCountry it can never speak — a hundred chapters is
  // chapters, and an opens-only country has none.)
  const hundredfoldClause = (c: HbCountryRow): string => {
    const names: string[] = [];
    if (countryHundredfoldSignOn(c) && !countryTwofoldSignOn(c))
      names.push(c.name);
    for (const s of subsOf(c.code))
      if (subHundredfoldOn(s) && !subTwofoldOn(s)) names.push(s.name);
    return names.length
      ? `; a gold ring marks ${names.join(" and ")} — the hundredfold: a hundred chapters read or heard there ${shownWhen}`
      : "";
  };
  // The aria voice of the second ring, in hundredfoldClause's
  // own shape: the places within this country that wear BOTH
  // rings in the shown day, named plainly — and the first
  // ring's clause above yields them to this one, so a place
  // at two hundred is spoken once, at its full count.
  const twofoldClause = (c: HbCountryRow): string => {
    const names: string[] = [];
    if (countryTwofoldSignOn(c)) names.push(c.name);
    for (const s of subsOf(c.code))
      if (subTwofoldOn(s)) names.push(s.name);
    return names.length
      ? `; two gold rings mark ${names.join(" and ")} — two hundred chapters read or heard there ${shownWhen}`
      : "";
  };

  // THE BLUE INNER TRACE (Oct 29, 2026) — a video watched
  // in the app traces the watcher's place from inside. Its voices (title/aria
  // only — Jason's ruling: no visible count words anywhere; the
  // legend's "Video watched" row is the only words it
  // carries). The clause is honest about what a watch is: a
  // video watched — never a chapter, never a light.
  const watchClause = (r: HbCountryRow): string =>
    r.watches > 0
      ? `; a blue inner trace marks ${r.name} — a video was watched here ${shownWhen}`
      : "";
  const watchTitle = (r: HbCountryRow): string =>
    r.watches > 0
      ? ` — a blue inner trace: a video was watched here ${shownWhen}`
      : "";
  // THE WATCH HONOR (Nov 4, 2026) — the voices of the blue
  // play badge, in the rings' own shapes: a title for the
  // badge itself (haloTitle's pattern), a fragment for a
  // subdivision's own title (the ivory ring's fragment
  // pattern), and a clause for the figure's aria voice
  // (ringClause's pattern). Unlike the ring clauses this
  // one CAN speak for an opens-only place — the honor is
  // watches alone, and a place can earn it with no chapter
  // opened at all.
  const watchHonorTitle = (name: string) =>
    `${name} — a blue play mark: ten or more videos watched here ${shownWhen}`;
  const watchHonorFragment = (honored: boolean): string =>
    honored
      ? ` — ten or more videos watched here ${shownWhen}; a blue play mark marks it`
      : "";
  const watchHonorClause = (c: HbCountryRow): string => {
    const names: string[] = [];
    if (watchHonorOn(c.code)) names.push(c.name);
    for (const s of subsOf(c.code)) if (watchHonorOn(s.code)) names.push(s.name);
    return names.length
      ? `; a blue play mark marks ${names.join(" and ")} — ten or more videos watched there ${shownWhen}`
      : "";
  };
  // KINDLING (Oct 29, 2026) — the voice of the warm-red ember:
  // 75 or more visits in the shown day, and no chapters yet. The
  // decision is kindled() in lib/heartbeat-display.ts, shared by
  // the disc and the closer-look panel so they always agree.
  const kindledClause = (r: HbCountryRow): string =>
    kindled(r) ? ` — kindled: 75 or more visits ${shownWhen}` : "";
  // The finest geography carries the trace, as it carries the
  // light (v3.1.1): a country's own trace stands only when none
  // of its shown subdivisions carries one.
  const countryWatchHeartOn = (c: HbCountryRow): boolean =>
    c.watches > 0 &&
    !shownSubdivisions.some((s) => s.country === c.code && s.watches > 0);

  // A CLOSER LOOK (Oct 29, 2026) — the enlarged, horizontal
  // United States panel under the disc reads the SAME shown set
  // as the disc (shownSubdivisions — today's rows at the live
  // default, the browsed day's while stepping back): no second
  // fetch, no second data path, so the panel can never disagree
  // with the disc above it. Its aria voice is built from the
  // disc's own phrases.
  const usShownSubdivisions = shownSubdivisions.filter(
    (s) => s.country === "US"
  );
  const closerLookLabel = gathering
    ? "An enlarged map of the United States, drawn horizontally so the states can be seen, at rest while today's count gathers."
    : usShownSubdivisions.length > 0
      ? `An enlarged map of the United States, drawn horizontally so the states can be seen. ${usShownSubdivisions
          .map(
            (s) =>
              (s.total > 0
                ? subdivisionPhrase(s)
                : s.opens > 0
                  ? subdivisionOpenPhrase(s) + kindledClause(s) + stillKnockingClause(s)
                  : `${s.name} — a video was watched here ${shownWhen}; it rests as a faint ember, not fully lit${kindledClause(s)}${stillKnockingClause(s)}`) +
              (subHaloOn(s)
                ? "; a green ring marks it — book finished here today"
                : "") +
              (subTwofoldOn(s)
                ? `; two gold rings mark it — two hundred chapters read or heard here ${shownWhen}`
                : subHundredfoldOn(s)
                  ? `; a gold ring marks it — the hundredfold: a hundred chapters read or heard here ${shownWhen}`
                  : "") +
              (subStillKnockingOn(s)
                ? `; a purple glow marks it — still knocking: a hundred visits here ${shownWhen}`
                : "") +
              (watchHonorOn(s.code)
                ? `; a blue play mark marks it — ten or more videos watched here ${shownWhen}`
                : "") +
              watchClause(s)
          )
          .join("; ")}.`
      : `An enlarged map of the United States, drawn horizontally so the states can be seen. No state carries a count ${shownWhen}.`;

  // The "on the Vine" day list below the map follows the SHOWN day
  // (Jason, Oct 24, 2026): at the live default these are today's
  // rows and the block renders exactly as it always has; while
  // browsing, the same list carries the stepped-to day's own rows
  // from the history, under that day's date. The lifetime tiles
  // above the list never follow — they are lifetime, and stay so.
  const vineRows: HbCountryRow[] = browsedDay
    ? browsedDay.countries
    : liveRows;
  // Subdivision rows of the shown set, grouped under their country
  // for the list ("United States — by state"); only the US can
  // appear in v3.1, but the grouping itself is generic.
  const shownSubdivisionGroups: [string, LiveSubdivisionDisplay[]][] = [];
  for (const s of shownSubdivisions) {
    const g = shownSubdivisionGroups.find(([c]) => c === s.country);
    if (g) g[1].push(s);
    else shownSubdivisionGroups.push([s.country, [s]]);
  }

  // The aria description of one mapped country. An ember country is
  // never described as lit: reading was recorded across it, it rests
  // as a faint ember, and its divisions carry the light.
  const describeCountry = (c: MapCountry): string => {
    if (tierOf(c) === "open") {
      const subs = shownSubdivisions.filter(
        (s) => s.country === c.code && (s.opens > 0 || s.watches > 0)
      );
      const base = `the app was opened in ${c.name} ${shownWhen} — ${fmt(allTimeOpensOf(c))} ${allTimeOpensOf(c) === 1 ? "visit" : "visits"} in all, and the Word has not been opened there yet; ${c.name} rests as a faint ember, glowing a little brighter with visits, not fully lit${kindledClause(c)}${countryStillKnockingClause(c)}${watchHonorClause(c)}${countryWatchHeartOn(c) ? watchClause(c) : ""}`;
      return subs.length > 0
        ? `${base}; its divisions rest as embers where recorded: ${subs
            .map((s) =>
              s.opens > 0
                ? subdivisionOpenPhrase(s) + kindledClause(s) + stillKnockingClause(s) + watchClause(s)
                : `${s.name} — a video was watched here ${shownWhen}; ${s.name} rests as a faint ember, not fully lit${kindledClause(s)}${stillKnockingClause(s)}`
            )
            .join("; ")}`
        : base;
    }
    if (modeOf(c.code) === "ember") {
      const subs = subsOf(c.code);
      return `reading recorded across ${c.name} — ${fmt(c.total)} ${c.total === 1 ? "chapter" : "chapters"} ${shownWhen}; ${c.name} itself rests as a faint ember, not lit, and its divisions are lit where recorded: ${subs.map((s) => subdivisionPhrase(s) + watchClause(s)).join("; ")}${ringClause(c)}${hundredfoldClause(c)}${twofoldClause(c)}${knockingClause(c)}${watchHonorClause(c)}${countryWatchHeartOn(c) ? watchClause(c) : ""}`;
    }
    return `${mapPhrase(c)}, lit in its own shape${ringClause(c)}${hundredfoldClause(c)}${twofoldClause(c)}${knockingClause(c)}${watchHonorClause(c)}${watchClause(c)}`;
  };

  const figureLabel = gathering
    ? "A soft world map drawn as a disc, at rest while today's count gathers."
    : browsedDay
      ? mapRows.length > 0 && shownCount > 0
        ? `A soft world map drawn as a disc. ${fmt(shownCount)} ${shownCount === 1 ? "chapter was" : "chapters were"} read or heard on ${longDate(browsedDay.date)}. Where the Word was opened that day: ${mapRows.map(describeCountry).join("; ")}.`
        : mapRows.length > 0
          ? `A soft world map drawn as a disc. No chapters were read or heard on ${longDate(browsedDay.date)} — the app was opened that day, and these places rest as faint embers: ${mapRows.map(describeCountry).join("; ")}.`
          : shownCount > 0
            ? `A soft world map drawn as a disc, with ${fmt(shownCount)} ${shownCount === 1 ? "chapter" : "chapters"} read or heard on ${longDate(browsedDay.date)}. No country shapes are lit for that day.`
            : `A soft world map drawn as a disc, at rest on ${longDate(browsedDay.date)} — no chapters were counted that day, and no country shapes are lit.`
      : mapRows.length > 0 && todayCount > 0
        ? `A soft world map drawn as a disc. ${fmt(todayCount)} ${todayCount === 1 ? "chapter was" : "chapters were"} read or heard today, ${longDate(today.date)}. Where the Word was opened${mapSource === "live" ? " today" : ""}: ${mapRows.map(describeCountry).join("; ")}.`
        : mapRows.length > 0
          ? `A soft world map drawn as a disc. No chapters have been read or heard yet today, ${longDate(today.date)} — the app has been opened, and these places rest as faint embers: ${mapRows.map(describeCountry).join("; ")}.`
          : todayCount > 0
            ? `A soft world map drawn as a disc, with ${fmt(todayCount)} ${todayCount === 1 ? "chapter" : "chapters"} read or heard today, ${longDate(today.date)}. No country shapes are lit yet.`
            : "A soft world map drawn as a disc, at rest in the early morning — the counting of chapters has only just begun, and no country shapes are lit yet.";

  // The prayer signs speak in the figure's own voice (they
  // carry legend rows, so — unlike the unsaid deep tier —
  // they are named): the candle as what it is, prayer and
  // never a count, and the answered day in the words of
  // the line at the map's head, spoken once for the whole
  // answered set (Dec 1, 2026 — the testimony moved into
  // words; each answered place also wears a small gold
  // ring at its own light).
  const prayerAria =
    (prayerLightOn
      ? " A warm, candle-like light rests on the Philippines. It is not a count — it marks prayer: we are praying for the Philippines, that the Word will be opened there."
      : "") +
    (chosenCandleOn
      ? " A warm, candle-like light rests on Sudan — a place chosen for prayer before the Word has been opened there. It is not a count — it marks prayer: we are praying for Sudan, that the Word will be opened there."
      : "") +
    (answeredNames.length
      ? ` Prayed for — and then they read: ${answeredNames.join(", ")}. A small gold ring rests at each answered place's light — a prayer answered: the Word was opened there today, after prayer.`
      : "");
  // The praying-hands clause that once closed this aria was
  // removed Nov 12, 2026 (Jason's ruling): the hands no longer
  // render — they were blocking the view of the places where
  // people are actually reading — so the aria no longer
  // describes a mark that isn't drawn.

  // THE GENESIS CORNERS clause (Dec 1, 2026 — Jason's crown):
  // the disc now rests on the crowned sheet — four angels at the
  // four corners of the earth, holding the four winds
  // (Revelation 7:1–3) — and the acknowledgment line under the
  // sheet says so in words, as the map's law requires: the
  // picture never carries meaning alone. The aria carries the
  // same sentence, since the figure's role makes its children
  // presentational. The angels are unnamed here as on the map:
  // the line names the errand only.
  const cornersAria =
    " Around the disc, at the four corners of its sheet, stand four angels holding the four winds — held, until the servants of God are sealed (Revelation 7:1–3).";

  // "The Vine Is Growing" (Oct 21, 2026) — the day-by-day record,
  // turned into a growth story on the map's own card: a continuous
  // calendar series (days with no counted beat stand honestly at
  // zero), rolling windows (last 7 days, the 7 before, last 30),
  // and every place that has ever lit. Live history only — the
  // snapshot carries no day series, and sources never mix.
  interface GrowthDay {
    date: string;
    chaptersRead: number;
    chaptersHeard: number;
    total: number;
    places: string[];
  }
  // (The calendar helpers — dayKeyToUTC, utcToDayKey, weekdayOf,
  // dayOfMonth — are defined above, beside day browsing, and shared
  // with this section.)

  const growthDays: GrowthDay[] = (() => {
    if (!liveActive || !live?.history || live.history.length === 0) return [];
    const byDate = new Map<string, LiveDay>();
    for (const d of live.history) byDate.set(d.date, d);
    const start = dayKeyToUTC(live.history[0].date);
    const end = dayKeyToUTC(live.today.date);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return [];
    const out: GrowthDay[] = [];
    for (let t = start; t <= end; t += 86_400_000) {
      const key = utcToDayKey(t);
      const d = byDate.get(key);
      const places = d
        ? [
            ...d.countries.map((c) => regionName((c.code || "").toUpperCase())),
            ...(d.subdivisions ?? []).map((s) => s.name || s.code),
          ]
        : [];
      out.push({
        date: key,
        chaptersRead: d?.chaptersRead ?? 0,
        chaptersHeard: d?.chaptersHeard ?? 0,
        total: (d?.chaptersRead ?? 0) + (d?.chaptersHeard ?? 0),
        places,
      });
    }
    return out;
  })();
  const sumWindow = (days: GrowthDay[], from: number, to?: number) =>
    days.slice(from, to).reduce((acc, d) => acc + d.total, 0);
  const growthLast7 = growthDays.length ? sumWindow(growthDays, -7) : 0;
  const growthPrev7 =
    growthDays.length > 7 ? sumWindow(growthDays, -14, -7) : 0;
  const growthLast30 = growthDays.length ? sumWindow(growthDays, -30) : 0;
  const growthPlaces = (() => {
    if (!liveActive || !live?.history) return 0;
    const seen = new Set<string>();
    for (const d of live.history) {
      // A place counts as lit on chapters, or on opens alone
      // (Oct 27, 2026 — an opens-only place rests on the map as
      // an ember, and the tile says "places lit": it is on it).
      for (const c of d.countries)
        if (c.total > 0 || (c.opens ?? 0) > 0) seen.add(c.code);
      for (const s of d.subdivisions ?? [])
        if (s.total > 0 || (s.opens ?? 0) > 0) seen.add(s.code);
    }
    return seen.size;
  })();
  const growthChart = growthDays.slice(-14);
  const growthMax = Math.max(1, ...growthChart.map((d) => d.total));
  const growthLabel = growthDays.length
    ? `Day-by-day chapters read and heard, ${longDate(growthDays[0].date)} through ${longDate(growthDays[growthDays.length - 1].date)}. Last 7 days: ${fmt(growthLast7)} chapters. The 7 days before: ${fmt(growthPrev7)}. Last 30 days: ${fmt(growthLast30)}. ${fmt(growthPlaces)} places have lit up on the map in this record.`
    : "";

  // THE DAY CHART SCROLLS SIDEWAYS (Jason, Oct 29, 2026 — his phone
  // screenshot: fourteen flex-1 bars squeezed until the newest days
  // fell off the right edge). The chart below gives every day a
  // fixed, comfortable width inside a horizontally scrollable row,
  // and the first time it appears it opens already scrolled to the
  // newest day at the right end — the days a neighbor most likely
  // came to see. Once only: the live refresh must never yank the
  // row back while someone is looking at an earlier day.
  const chartScrollRef = useRef<HTMLDivElement | null>(null);
  const chartScrolledOnce = useRef(false);
  useEffect(() => {
    const el = chartScrollRef.current;
    if (!el || chartScrolledOnce.current || growthChart.length === 0) return;
    el.scrollLeft = el.scrollWidth;
    chartScrolledOnce.current = true;
  }, [growthChart.length]);

  const tiles: { label: string; value: number | null; sub: string }[] = [
    {
      label: "Chapters read",
      value: gathering ? null : totals.chaptersRead,
      sub: "opened and read here",
    },
    {
      label: "Chapters heard",
      value: gathering ? null : totals.chaptersHeard,
      sub: "in Grandpa Teddy's voice",
    },
    {
      label: "Books finished",
      value: gathering ? null : totals.booksFinished,
      sub: "cover to cover, by neighbors",
    },
    {
      label: "Chapters waiting",
      value: library.audioChapters,
      sub: "every one read aloud, free",
    },
  ];

  return (
    <section
      aria-labelledby="heartbeat-heading"
      className="mx-auto max-w-6xl px-0 pb-4 pt-6 sm:px-6"
    >
      {/* The #earth-map anchor lands on the card itself (Oct 30,
          2026): on the section, the jump stopped at an 80px scroll
          margin — 15px more than the 65px sticky header needs —
          plus the section's own 24px top padding above the card,
          so the view settled a little above the map. On the card
          with a 72px margin (the header + a breath of air), the
          landing settles on the panel: heading and disc in frame.
          The card also wears tabIndex={-1} (Dec 15, 2026): the
          hero's Earth Map door glides the reader here itself and
          lands focus on the card, so keyboard and screen-reader
          readers arrive where sighted readers do. */}
      <div
        id="earth-map"
        tabIndex={-1}
        className="scroll-mt-[4.5rem] overflow-hidden rounded-2xl border border-gold-500/15 bg-vineyard-900 px-6 py-10 sm:px-10"
      >
        <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
          The Body, Reading
        </p>
        <h2
          id="heartbeat-heading"
          className="mt-2 text-center font-display text-2xl text-cream-50 sm:text-3xl"
        >
          One Vine, many neighbors
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-cream-100/85">
          This is the heartbeat of the Body in this little corner of the
          internet — chapters opened, chapters heard, whole books finished,
          counted in totals only. Not just numbers… neighbors.
        </p>

        {/* The world alone — a pure map since v3.1.3 (the vine
            overlay was deleted: it never read unmistakably as a
            vine). A counted country lights up in its own silhouette
            (and its subdivisions within it), named in the text
            below. The map's lights are geography only — today's
            chapter total is text, in the caption. */}
        {/* (Second size pass, Nov 1, 2026 — see MAP_SCALE's
            note: on phone widths this figure bleeds 16px toward
            the card's edges, -mx-4, and the column widens to
            max-w-3xl from sm up.) */}
        {/* (Third size pass, Dec 20, 2026 — Jason: "increase
            the height of the map so that we can see it a little
            bit better — I'm not sure anyone can tell what's
            happening there unless they're like us and know
            what's going on, so we should help with that." The
            sheet's proportions are crowned and untouchable, so
            the map grows the only way it honestly can: WIDER,
            and the height follows the sheet's own aspect. The
            map column — this figure, the honor lines at its
            head, the legend strip and the closer-look panel
            below — widens from max-w-3xl to max-w-4xl from sm
            up (+128px of width, and the same proportion of
            height), and on phones the section's own side
            padding (px-2) rests at zero so the card, and with
            it the figure, takes the screen's whole width.
            Nothing inside the sheet moved: no seat, scale,
            mark, or color changed — the same map, bigger.) */}
        {/* THE GOLDEN SCROLL (Nov 3, 2026) — the honor stands
            ABOVE the disc, outside the legend, exactly where
            Jason placed it: the legend below the disc is not
            crowded by so much as a row, and the feat gets a
            place of its own at the map's head. One line per
            place that earned it in the shown day, most books
            first, in the map's own voice and the caption's own
            number style (Telling 1 writes its counts as
            numerals: "8 whole books finished"). For a past
            shown day the line names that day the way the
            caption does — "on {long date}". Most days this
            renders nothing at all: the threshold is ten whole
            books in one place in one day, and the scroll is
            rare on purpose. */}
        {scrollPlaces.length > 0 ? (
          <div className="mx-auto mt-6 flex max-w-4xl flex-col items-center gap-1.5 px-2">
            {scrollPlaces.map((p) => (
              <p
                key={`${p.name}-${p.books}`}
                className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1.5 text-center text-xs font-semibold text-gold-300 sm:text-sm"
              >
                <GoldenScrollGlyph />
                {fmt(p.books)} books finished in {p.name}
                {browsedDay
                  ? ` on ${longDate(browsedDay.date)}`
                  : " today"}
                .
              </p>
            ))}
          </div>
        ) : null}
        {/* THE ANSWERED LINE (Dec 1, 2026 — Jason's settled
            ruling): the answered day's testimony in words at
            the top of the map — "just have it mention them
            at the top in the ocean" — with the one sunburst
            at the line's left as its emblem ("that big sun
            burst looking thingy can be to the left of
            that?"). It stands at the map's head, above the
            disc, where the golden scroll stands: the disc's
            own top ocean was measured for type and found
            too pinched — inside the rim, the Arctic water
            narrows to a few hundred units between the
            northern coasts, and no honest line at a
            readable size rests wholly over water there
            (the same proof that moved the legend off the
            disc on Oct 29, 2026) — so the words stand over
            the deep panel at the disc's head, at full size,
            and never over land at all. One quiet line, no
            pill, the names in the lights' gold; when no
            prayer was answered today it renders nothing. */}
        {answeredNames.length > 0 ? (
          <div className="mx-auto mt-6 flex max-w-4xl items-center justify-center gap-2.5 px-2">
            <AnsweredSunGlyph />
            <p className="text-center text-sm font-medium text-cream-100/90 sm:text-[15px]">
              Prayed for — and then they read:{" "}
              <span className="font-semibold text-gold-300">
                {answeredNames.join(" · ")}
              </span>
            </p>
          </div>
        ) : null}
        {/* THE BIBLE CROWN, IN WORDS (Dec 20, 2026): the
            whole-Bible honor's line at the map's head, beside
            the answered line — one line per place the crown
            names, in the crown's own white-gold. PERMANENT,
            unlike every day honor above it: the places are
            decided from all-time completions (bibleCrownPlaces
            in lib/heartbeat-display.ts), so the line stands on
            quiet days and busy days alike, and day browsing
            never moves it. A place is named from its first
            all-time completion (Jason's ruling, Dec 20, 2026:
            Florida finished the whole Bible, so Florida wears
            the crown) — the line speaks the finest geography
            that carries a completion, and the country only
            when no subdivision of it does. Most days for a
            long while this renders nothing at all: the crown
            is rare on purpose. */}
        {bibleCrownNamed.length > 0 ? (
          <div className="mx-auto mt-6 flex max-w-4xl flex-col items-center gap-1.5 px-2">
            {bibleCrownNamed.map((p) => (
              <p
                key={`bible-crown-line-${p.code}`}
                className="inline-flex items-center gap-2 text-center text-sm font-medium text-cream-100/90 sm:text-[15px]"
              >
                <BibleCrownGlyph />
                <span>
                  {p.name} —{" "}
                  <span className="font-semibold" style={{ color: BIBLE_CROWN }}>
                    a reader finished the whole Bible
                  </span>
                  .
                </span>
              </p>
            ))}
          </div>
        ) : null}
        {/* THE EARTH MAP, AS REAL TEXT (Dec 15, 2026): Jason
            chose the title as live type above the rebuilt
            clean box — the new sheet carries no baked-in
            lettering anywhere — set in the same gold,
            letter-spaced display idiom as the Revelation
            citation below the panel. */}
        <h3 className="mt-8 text-center font-display text-lg font-semibold tracking-[0.35em] text-gold-300 sm:text-xl">
          THE EARTH MAP
        </h3>
        <figure role="img" aria-label={figureLabel + prayerAria + cornersAria} className="-mx-6 mt-6 sm:mx-auto sm:max-w-4xl">
          {/* THE GENESIS CORNERS (Dec 1, 2026 — Jason's crown):
              the disc rests on the crowned sheet — a square
              dark-green sheet in the manner of Ferguson's 1893
              map, the antique double gold neatline, and one
              angel at each corner of the sheet, OUTSIDE the
              disc: Michael (NE), Raphael (SE), Gabriel (SW),
              Phanuel (NW) — 1 Enoch 40's four, unnamed on the
              map, each figure the angel's own crowned-stills
              art, cut whole, in the blue radiance that is the
              angels' settled form (white, with blue light);
              Gabriel's presence the strongest, polished and
              raised at Jason's word the same evening. The gold
              arch canopies that crowned the proof's first
              building came OFF at his approval of Judah's
              replacement: each angel's crowning is his own
              light — a soft column of his blue presence rising
              off him; the top posts' columns break the frame's
              top line and fade into the sheet's margin, the
              bottom posts' rise toward the world and dissolve
              before the rim. Nothing built stands over any
              angel; the neatline and the plinths stay — the
              frame's metal. The frame is ONE still image
              (public/images/map-corners-frame-dressed.webp —
              the dressed sheet's fresh address, Dec 1, 2026:
              the frame first shipped as map-corners-frame.webp
              and the dressed install moved to a new path so no
              phone keeps serving the cached bare sheet; built
              by map-fix/build_frame_install.py from the crowned
              sheet build); the disc inside it is THIS LIVE
              COMPONENT, untouched — the sheet's circle seat is
              plain field in the image, and the live disc covers
              it exactly: the disc face (r=497 of the 1000-unit
              viewBox) is seated at 67.26% of the sheet's width
              (the sheet's circle, r=529.5 of 1584, divided by
              the face's 0.994 of its box), centred. Every light,
              ring, trace, and control renders exactly as it did
              on the bare card — the frame surrounds the map; it
              never covers land or lights. The acknowledgment
              line under the sheet names the errand in words
              (Revelation 7:1–3), as in the crowned proof.
              THE DRESSED SHEET (Dec 1, 2026, later — Jason's
              crown on the dressed proof): the frame asset is
              now the dressed sheet — Revelation 7:1–3 typeset
              whole along the bottom margin, Genesis 1:9 turned
              up the left margin (both letter-exact from the
              app's own chapter text), the "THE EARTH MAP ·
              Word of God Risen" ribbon cartouche at top center,
              engraved corner scrollwork, a whisper vine border
              inside the neatline, gentle aging that dulled none
              of the blue glow. The top posts' light columns no
              longer end at the box: the canvas carries a
              transparent spill zone above the sheet and the
              columns fade to nothing in open space (Jason's
              ruling — extend the light, not the box). The
              canvas is taller for it (1584x1844), so the disc's
              seat drops to top-[57.05%] — the sheet's circle
              center on the tall canvas; the disc's width share
              (67.26%) is unchanged and the disc itself is
              pixel-identical to the bare-sheet install.
              THE FERGUSON SHEET (Dec 4, 2026 — Jason's crown on
              the Ferguson proof, his depth steering, and his
              margin wording): the frame is now the dressed sheet
              in the manner of Ferguson's 1893 Square and
              Stationary Earth — a ring of painted ice peaks
              standing on the disc's rim (named nowhere, as he
              ruled), the disc given thickness (a dark side wall
              under the rim, deepest at the bottom) and a cast
              shadow on the sheet, a deep crescent beneath the
              disc over a deepened bottom margin, the sheet laid
              on an aged parchment mat with its own shadow (the
              canvas grew a mat's width on the left, right and
              bottom — 1712x1972 — so the disc's seat moves to
              top-[56.59%], w-[62.23%]; the top stays open so the
              light still spills into the page), ground swells
              and contact shadows under the angels' platforms,
              and the bottom margin's scripture carries Jason's
              heading under its citation: "Scripture that
              supports this Earth Model". The angels are the
              crowned frame's own pixels, untouched — verified
              pixel for pixel against the outgoing sheet (0
              changed ink pixels in every crowned region), and
              the asset is saved lossless so no crowned pixel is
              re-quantised. Ferguson's one depth NOT taken: his
              disc's perspective tilt — this disc is a living
              map, and its lights must land on true places
              face-on. Built by map-fix/painted-water-proof-
              2026-12-04/build_ferguson_install.py; 0
              generations.
              THE SOLID WALL + THE SCALE FIX (Dec 4, 2026,
              later still): grading the live sheet on his
              phone, Jason ruled the jagged peaks too much —
              "can we just do it solid ice wall" — and then
              caught the install's quiet cost: "I hope we
              didn't make the Angels scale down in size due
              to giving it depth." He was right: the grown
              canvas (1712x1972) rendered at the same figure
              width had shrunk every crowned element, angels
              included, to 1584/1712 = 92.5% of its crowned
              size. The frame is now the SOLID-wall sheet
              rebuilt at the crowned canvas, 1584x1844
              (map-corners-frame-ferguson-solid-1584-2026-
              12-04.webp — the fresh address, per the cache
              law): one smooth band of ice on the rim in
              place of the peaks, and everything else the
              Ferguson install painted — the disc's side
              wall and cast shadow, the deep beneath, the
              grounds, Jason's heading — carried over pixel
              for pixel. The seat returns to the crowned
              geometry (top-[57.05%], w-[67.26%]). What did
              not carry: the parchment mat — inside the
              original canvas there is no room for it (the
              crowned sheet fills its canvas edge to edge)
              except by shrinking the sheet's content or
              painting over its border, so the sheet once
              again meets the page exactly as the crowned
              dressed sheet did. The angels are verified
              against the crowned dressed sheet: 0 changed
              ink pixels in every crowned region, and each
              angel's ink bounding box identical in sheet
              pixels on an identical canvas — their on-screen
              size is the crowned size by construction.
              Built by build_ferguson_solid_1584.py; 0
              generations.
              THE TOPFIX (Dec 4, 2026, 16:20): Jason's eye
              again — "the edges of the Angels at the top
              have infiltrated the ice ring's border — or
              is that something else." It was the wall's
              own guard: at the bottom the band runs under
              a pixel-precise guard and yields only at
              Gabriel's light column itself, but at the top
              it still obeyed the two posts' whole RECTANG-
              ULAR guard boxes — so where the rim arc
              crosses those boxes (42-46 degrees NE,
              134-137 degrees NW, measured) the band simply
              vanished, leaving flat-cut ends and a boxy
              bite out of the ring right beside each top
              platform. The fix releases the top boxes for
              the wall layer under the SAME pixel-precise
              guard (open field only, never blue presence):
              the band now runs continuous through both
              arcs, passing behind the platforms and
              stopping short of the light, exactly as at
              the bottom. The angels are untouched —
              verified again: 0 changed ink pixels in
              every crowned region against the crowned
              dressed sheet, alpha identical across the
              whole canvas, and against the previous live
              sheet every change is confined to the two
              arcs (plus 45 shadow-feather pixels a single
              value-step deep at the boxes' lower edge).
              Fresh address per the cache law
              (map-corners-frame-ferguson-solid-1584-
              topfix-2026-12-04.webp); the seat is
              unchanged (top-[57.05%], w-[67.26%]).
              Built by build_ferguson_solid_topfix.py; 0
              generations.
              THE BOTFIX (Dec 4, 2026, 16:31): Jason's eye
              once more — "The bottom of the ring is also
              cutoff." It was, and it was ours three ways:
              the wall's height tapered to a third at
              bottom centre (11px against 30-39 elsewhere),
              the Revelation block's RECTANGULAR guard —
              the same disease the topfix cured at the
              top — sliced even that stub off level at
              y=1580, and the plate's side wall was cut by
              the same box, so the disc had no thickness
              at bottom centre either; measured on the
              live sheet, the ring's coverage fell from
              ~1,400-1,600 px per 5 degrees to 375 at
              bottom centre, its ice ending ABOVE the
              face edge, hidden behind the disc itself.
              THE FIX (build_ferguson_solid_botfix.py):
              the taper is gone — the band keeps its full
              height all the way round — and in the bottom
              sector the rectangle guard is replaced by
              the MOAT: open field with at least 5px of
              clearance from any ink. The wall's reach is
              capped per angle at 6px short of the first
              ink along its ray (the cap following the
              ink's envelope, never its skyline), so the
              band runs whole behind the scripture block's
              zone the way it runs behind the angels'
              platforms — as tall as the letters allow,
              never over one. The underside is completed
              to the layout of Ferguson's own 1893 sheet,
              whose bottom margin Jason held up the same
              hour ("I like the way this is layed out"):
              the disc rests on a broad, dark underside —
              the side wall thickened toward the bottom
              (slope 15 to 21) and the deep crescent
              deepened and reaching further in the bottom
              sector — with our scripture margin below it,
              ours exactly: the Revelation 7:1-3 block and
              Jason's heading as they stood. Measured
              after: bottom-centre coverage 857-953 px
              per 5 degrees (was 375-383), the flanks
              1,600+, the bright edge present at every
              degree of the arc.
              THE BLURRY SCRIPTURE, SAME PASS (Jason,
              16:36): "our map has had some scripture on
              it that is very blurry compared to the rest
              of the map." The cause: the crowned dressed
              sheet itself was saved LOSSY — 385 KB for
              this painting, where the Ferguson builds run
              ~2.0 MB lossless — and lossy compression
              eats the finest detail first, which on this
              sheet is the margin lettering. Both
              scripture blocks (the Revelation passage and
              citation, the Genesis 1:9 margin and its
              citation) are therefore RE-TYPESET in the
              same build: the old glyphs lifted (sparse-
              gold cover only, so the angels' lit platform
              stone, which shares the letters' warm tone,
              is never taken) and filled from the
              surrounding field, the same words rendered
              fresh in the sheet's own Noto Serif Display,
              supersampled x4 and downscaled once, fitted
              to the originals' measured bands, centres
              and ink colour. NOT ONE CHARACTER CHANGES —
              the texts were transcribed letter for letter
              from the crowned sheet and match WEB
              Rev 7:1-3 and Gen 1:9 exactly. The cartouche
              was checked and left: a title, not
              scripture, and large enough to have survived
              the lossy save sharp.
              THE ANGELS UNTOUCHED: 0 changed ink pixels
              in every crowned region against the crowned
              dressed sheet OUTSIDE the two re-typeset
              scripture zones, alpha identical; the only
              ink that changed anywhere is the scripture
              lettering itself, replaced letter-exact.
              Saved LOSSLESS (1,945 KB; the outgoing live
              asset was 1,957 KB — sharpness here costs
              nothing; the lossy 385 KB dressed sheet was
              the false economy). Fresh address per the
              cache law (map-corners-frame-ferguson-solid-
              1584-botfix-2026-12-04.webp); the seat is
              unchanged (top-[57.05%], w-[67.26%]).
              RIMFIX (Dec 4, 2026, 17:10) — Jason, from
              his own screenshot of the live page: "Can u
              see the icewall that has the light from the
              angels infringing?" His ruling on the fix:
              "the wall holds its edge, the light yields
              at the rim." Measured on the BOTFIX sheet,
              the infringement was in the wall's
              SILHOUETTE and its surroundings, not its
              body: the band itself was never interrupted
              (0.00% of its pixels are blue presence), but
              (1) the per-angle reach cap traced EVERY
              non-field pixel as ink — the angels' soft
              halo included — so wherever a halo mass
              neared the rim, the wall's edge pulled back
              around the glow itself: a flat rectangular
              step on Raphael's arc (sheet ~1145-1190 x
              1435-1480) and detours at the other corners;
              and (2) what halo did reach the rim's
              approach zone stood un-faded right up to
              the edge line. THE FIX
              (build_ferguson_solid_rimfix.py): the cap
              now traces HARD ink only — the blue
              presence itself (the columns and aura
              cores, which the wall still yields to, as
              crowned), gold ink, and every dense
              non-field mass (figures, robes, platforms)
              — so the band runs its true harmonic
              silhouette past the glow and renders clean
              and solid over where the glow was; and the
              halo component of the base is blended back
              toward the sheet's own field tone under a
              smooth radial falloff seated on that same
              edge (full strength at the edge, easing to
              nothing 55px beyond it; the lift estimate
              is blurred before use, so there is no clip
              line in the glow itself). The light keeps
              spilling everywhere else exactly as
              crowned — open field, outside the box, the
              platforms, the columns themselves (blue
              presence and bright cores are never faded).
              Measured after: Raphael's arc edge step
              11.2px -> 0.6px per 2 degrees; of 20,975
              pixels changed against the BOTFIX sheet,
              15,860 are the wall band itself, 4,674 its
              own shadow fringe, 348 the glow approach,
              1,152 the shared re-typeset zones, and 65
              strays at a max channel delta of 1 (the
              shadow's last rounding step). HARD ink:
              the rimfix changes ZERO hard pixels the
              BOTFIX sheet did not already carry (the
              790 hard pixels that differ from the
              dressed sheet are BOTFIX's own identical
              set — the bevel hairline ring and the
              glyph-lift margins); alpha identical. The
              re-typeset scripture keeps its sharpness
              (11.70 -> 11.71, 8.87 -> 8.87); the ring's
              bottom profile is unchanged. One honest
              measure: the dressed sheet's field at the
              rim is already dark (lum 21-30 along the
              corner rays), so the falloff's work is
              small — the bright masses near the corners
              are the platforms' own lit grounds, which
              are crowned and were not touched. Saved
              LOSSLESS (1,943 KB). Fresh address per the
              cache law (map-corners-frame-ferguson-
              solid-1584-rimfix-2026-12-04.webp); the
              seat is unchanged (top-[57.05%],
              w-[67.26%]).
              Built by build_ferguson_solid_rimfix.py and
              build_ferguson_solid_1584_rimfix.py; 0
              generations. */}
          {/* THE BLACK CAP, CLIPPED (Dec 15, 2026, late —
              Jason, on his phone: "there's some black space on
              top of the map... some kind of green stuff coming
              up from the top of the angels"). He was right, and
              it is in the sheet's own canvas: the crowned
              unified painting stands 1584x1844, and its top
              260 rows are a black cap — pure black to y≈99,
              then the two top angels' light columns standing
              in the black as a pair of dark-green pillars
              (measured on the asset: near-black runs y 0–259
              across 90% of the width, the pillars the rest;
              the sheet's own top edge, full-width green with
              its neatline, begins at y=260; the bottom of the
              canvas carries no such band). The dressed sheets
              before it spilled that light through a
              TRANSPARENT zone, so it faded over the card; the
              unified export painted the zone black instead.
              THE FIX IS A WINDOW, NOT A REPAINT: the asset
              file is untouched, and this overflow-hidden
              wrapper simply starts the visible canvas at the
              sheet's own top edge — the sheet stack inside
              (sheet, swirls, disc, wreath, controls) rides up
              by exactly those 260 rows (260/1584 = 16.4141%
              of the width, as a negative top margin), every
              layer together, so the disc's seat, the zoom
              fence and every crowned registration stand
              exactly as measured. Nothing of the sheet
              itself is hidden: the crop ends where the sheet
              begins. */}
          <div className="overflow-hidden">
          <div className="relative" style={{ marginTop: "-16.4141%" }}>
            {/* THE CLEAN BOX (Dec 15, 2026): rebuilt from the
                crowned sheet's own clean ground and grain with
                no lettering composed anywhere; the four corner
                angels' pixels were protected and carried over
                unchanged. The empty-plaque alternate is staged
                at map-corners-frame-ferguson-solid-1584-
                cleanbox-plaque-2026-12-15.webp. 0 generations. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- the crowned frame is one graded still; the image optimizer would recompress the angels' light */}
            <img
              src="/images/map-corners-frame-ferguson-solid-1584-unified-maxres-2026-12-15.webp"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none block w-full select-none"
            />
            {/* THE SWIRLS LEARN TO SWIRL (Jason, Dec 7, 2026,
              evening): "the swirls on the actual app do not
              move right now I want them to" — the four gold
              SPIRALS of the sheet's vine border, one curled
              beside each corner angel (centres at sheet px
              NW (90,344), NE (1492,344), SW (90,1758),
              SE (1492,1758)), now turn slowly in place.
              Nothing was drawn and nothing repainted: each
              spiral rides its own DISC layer cut whole from
              the sheet itself — spiral, its painted shade,
              and the field it sits on, in true colours —
              under a static INK layer carrying every painted
              line that crosses the disc (the vine hairline,
              the neatlines, vines, arcs, dots, leaves), so
              the border's linework never moves and never
              loses its seat while the disc turns beneath it.
              The base sheet is the rimfix sheet byte-for-byte
              everywhere but the four seats (verified pixel
              by pixel, alpha included), where each seat is
              filled with the disc paint's own angular
              average — seen only through the disc's soft
              rim. The angels are untouched and unmoved; the
              spirals turn BEHIND them, one full turn in
              forty seconds, mirror pairs counter-turning
              (globals.css .hb-swirl-cw / .hb-swirl-ccw),
              resting still under prefers-reduced-motion.
              Fresh addresses per the cache law; the seat is
              unchanged. Built by build_swirl_layers.py
              (workspace/map-fix/swirl-anim-2026-12-07);
              0 generations. */}
            {/* eslint-disable @next/next/no-img-element -- layer patches cut from the crowned sheet itself; the optimizer would recompress them */}
            <img
              src="/images/map-swirl-nw-2026-12-07.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="hb-swirl-cw pointer-events-none absolute h-auto w-[10.101%] select-none"
              style={{ left: "0.6313%", top: "14.3178%" }}
            />
            <img
              src="/images/map-swirl-ink-nw-2026-12-07.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute h-auto w-[10.101%] select-none"
              style={{ left: "0.6313%", top: "14.3178%" }}
            />
            <img
              src="/images/map-swirl-ne-2026-12-07.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="hb-swirl-ccw pointer-events-none absolute h-auto w-[10.101%] select-none"
              style={{ left: "89.1414%", top: "14.3178%" }}
            />
            <img
              src="/images/map-swirl-ink-ne-2026-12-07.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute h-auto w-[10.101%] select-none"
              style={{ left: "89.1414%", top: "14.3178%" }}
            />
            <img
              src="/images/map-swirl-sw-2026-12-07.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="hb-swirl-ccw pointer-events-none absolute h-auto w-[10.101%] select-none"
              style={{ left: "0.6313%", top: "90.9978%" }}
            />
            <img
              src="/images/map-swirl-ink-sw-2026-12-07.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute h-auto w-[10.101%] select-none"
              style={{ left: "0.6313%", top: "90.9978%" }}
            />
            <img
              src="/images/map-swirl-se-2026-12-07.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="hb-swirl-cw pointer-events-none absolute h-auto w-[10.101%] select-none"
              style={{ left: "89.1414%", top: "90.9978%" }}
            />
            <img
              src="/images/map-swirl-ink-se-2026-12-07.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute h-auto w-[10.101%] select-none"
              style={{ left: "89.1414%", top: "90.9978%" }}
            />
            {/* eslint-enable @next/next/no-img-element */}
            <div className="absolute left-1/2 top-[57.05%] w-[54.4%] -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
          {/* THE SEA SANDWICH (Dec 12, 2026 — the iOS fix; the
              layer law lives in components/SeaDisc.tsx): the
              living water used to ride INSIDE the world SVG
              below, in a <foreignObject>. iOS Safari renders
              HTML-in-SVG at its unscaled size and drops the
              clip, so on a real iPhone the sea ballooned out
              of the disc and covered the page. The water now
              rides as three plain stacked layers, and nothing
              painted has changed: (1) this underlay SVG —
              the sea's gradient ground and its still frame,
              native SVG, clipped to the disc's face as
              always; (2) the HTML video layer — the footage
              in a world-sized frame (sized and offset by the
              same pan/zoom the viewBox carries, so it zooms
              with the map exactly as before), clipped to the
              face by a CSS circle; (3) the world SVG itself,
              given position so it paints above both. The
              gradient and the face clip live in the underlay
              now — their only painters moved with them.
              THE ROUND WINDOW (Dec 15, 2026, later — Jason:
              "the map when it gets closer should have the
              circular shape and not expand to show its edges
              outside of the wreath"). The zoom works by
              cropping the viewBox, so a zoomed layer paints
              the disc box's whole SQUARE — corners and all —
              and the map spilled past the circle and the
              wreath. Each of the three layers now also wears
              a CSS circle fence at the face's own radius
              (49.7% of the square box, the video frame's own
              measure) in ELEMENT-box coordinates, which never
              zoom: at every zoom and pan the map ends exactly
              at the circle, and looking closer is looking
              through a round window — the map grows inside
              the circle, the circle never grows. The wreath
              and the zoom controls stand outside the fenced
              layers (later siblings), untouched. */}
          <svg
            viewBox={mapViewBox}
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{
              clipPath: "circle(49.7% at 50% 50%)",
              WebkitClipPath: "circle(49.7% at 50% 50%)",
            }}
          >
            <defs>
              <radialGradient id="hb-sea" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#2a7ab0" />
                <stop offset="55%" stopColor="#1f6395" />
                <stop offset="100%" stopColor="#174a73" />
              </radialGradient>
              <clipPath id="hb-disc-face">
                <circle cx="500" cy="500" r="497" />
              </clipPath>
            </defs>
            <circle cx="500" cy="500" r="497" fill="url(#hb-sea)" />
            <image
              href={SEA_STILL}
              x="0"
              y="0"
              width="1000"
              height="1000"
              clipPath="url(#hb-disc-face)"
              preserveAspectRatio="none"
            />
          </svg>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              clipPath: "circle(49.7% at 50% 50%)",
              WebkitClipPath: "circle(49.7% at 50% 50%)",
            }}
          >
            <div
              className="absolute overflow-hidden"
              style={{
                width: `${zoom * 100}%`,
                height: `${zoom * 100}%`,
                left: `${(-pan.x * zoom) / 10}%`,
                top: `${(-pan.y * zoom) / 10}%`,
                clipPath: "circle(49.7% at 50% 50%)",
                WebkitClipPath: "circle(49.7% at 50% 50%)",
              }}
            >
              <SeaVideo
                still={SEA_STILL}
                video={SEA_VIDEO}
                className="h-full w-full"
              />
            </div>
          </div>
          <svg
            viewBox={mapViewBox}
            aria-hidden="true"
            focusable="false"
            // Scroll fix v2 (Nov 6, 2026, evening): the page ALWAYS
            // keeps its vertical scroll over the map — pan-y in every
            // state. v1 set touch-action: none at rest and while
            // dragging; on Jason's phone a swipe starting on the map
            // still stuck dead even unzoomed, because "none" tells
            // the browser the map owns every touch from touch-start.
            // What pan-y costs: a two-finger pinch that runs mostly
            // vertical may scroll the page instead of zooming on
            // some browsers — the + / - buttons and double-tap
            // remain the sure zoom routes. A committed sideways pan
            // still works: pan-y yields vertical scroll to the page
            // and leaves horizontal drags to the page's own handlers.
            className="relative w-full select-none"
            style={{
              touchAction: "pan-y",
              clipPath: "circle(49.7% at 50% 50%)",
              WebkitClipPath: "circle(49.7% at 50% 50%)",
            }}
            onTouchStart={onMapTouchStart}
            onTouchMove={onMapTouchMove}
            onTouchEnd={onMapTouchEnd}
            onTouchCancel={onMapTouchEnd}
            onDoubleClick={onMapDoubleClick}
          >
            <defs>
              <filter id="hb-soft" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
              {/* the covenant bow's own softening (Nov 4,
                  2026) — a wider blur than hb-soft, so the
                  rim's six bands melt into one another */}
              <filter id="hb-bow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="10" />
              </filter>
              {/* the sea — a deep teal-blue radial depth (water
                  pass, Jason, Oct 27, 2026): the disc's ground is
                  deep water, #175263 lifted at the center and
                  settling to #0b2836 at the rim. Lighter and
                  bluer than the greens it replaces, but still a
                  night sea: unlit land composited over its
                  brightest point stays below the faintest ember,
                  so land still reads as land and every light
                  still reads as light.
                  SECOND WATER PASS (Nov 1, 2026, Jason again:
                  "make the ocean like a sea a bit more realistic
                  or at least lighter blue"): the night sea lifts
                  to a true ocean blue — #2a7ab0 at the heart,
                  #1f6395 mid-water, #174a73 at the rim — lighter
                  toward the disc's heart, deeper at the rim, so
                  it still reads as water with depth, never a
                  flat fill. Every mark was re-proven against the
                  brighter water before the change (composited
                  separations measured, not eyeballed): the land
                  reads BETTER on the new blue, the gold lights,
                  embers and their rims, the ivory and
                  hundredfold rings, both purples, kindling's
                  red and the legend all hold their separations
                  at or above the old sea's. One mark took a
                  minimal depth adjustment — the blue watch
                  trace, whose pale line lost the most ground
                  over pale land; see WatchTraceMark's note. The
                  hero slide's disc wears these same stops, so
                  both maps are the same world, and the two
                  deep-sea panels below (the legend strip, the
                  closer look) follow the rim to #174a73 as they
                  were always designed to — panel and rim are
                  one color.
                  PAINTED WATER PASS (Dec 4, 2026 — Jason, on
                  seeing the painted Earth map heading the
                  Prayers for the Places page: "make the water
                  like the painted map — that looked really good
                  — and leave the countries how they are"; the
                  V2 proof crowned the same day): the disc's
                  water is now a painted sea — a deep teal-green
                  watercolor wash (base (44,85,72) family,
                  sampled from that painting: mottled pooling,
                  speckle, grain, a slight deepening at the
                  coasts) carried on ONE pre-rendered texture
                  (public/images/map-sea-painted-2026-12-04.webp,
                  a fresh address per the cache law) laid over
                  this gradient and under the land. SEA ONLY, by
                  construction: inside the coastline's preserve
                  band the texture IS this blue gradient, so the
                  translucent land (0.78) composites over exactly
                  the ground it has today and the countries
                  render pixel-identical (verified numerically
                  at build: 0 differing pixels over the eroded
                  land mask); outside the band the painted water
                  runs to the rim. This gradient circle stays
                  beneath the texture as the load-time fallback,
                  and the panels below keep their own seas, as
                  built. Every light, ring, and trace was
                  re-proven against the teal in the proof: the
                  gold keeps its separation, better than on the
                  retired parchment proof; the disc sits quieter
                  in its sheet — a deep pool, not a medallion —
                  the trade Jason chose with his eyes open.
                  PAINTED WATER REFINEMENT (Dec 4, 2026, later
                  the same day — Jason, on the live install:
                  "We wanted the water to look more like the
                  original painting"; the white in it is "like
                  ocean swirls"; "make the water the same on
                  the US version"; "Must change the legend
                  portion to look the same as the water"): the
                  texture was rebuilt FROM the painting itself
                  — its own water, harvested from Jason's
                  screenshot of it (the original file did not
                  survive the Prayers page's true-geometry
                  re-render), laid down as a tonal wash and
                  finished with irregular pooling shapes and
                  pale curling swirls in the painting's own
                  palette, its median matched to the painting's
                  water (the first texture ran deeper and
                  smoother than the painting, and Jason's eye
                  caught both). New fresh addresses, per the
                  cache law: the disc and the hero slide wear
                  map-sea-painting-2026-12-04.webp; the
                  closer-look panel wears its own
                  map-sea-us-painting-2026-12-04.webp, built in
                  panel space under the same preserve rule (the
                  states verified pixel-identical over it); the
                  legend strip wears a plain rectangle of the
                  same field, map-sea-strip-painting-2026-12-04
                  .webp, as its panel background. The preserve
                  rule is unchanged: under every land the
                  texture is still this blue gradient, so no
                  country and no state moved or changed color.
                  THE SWIRL PASS (Dec 4, 2026, last of the
                  day — Jason sent a picture, a bright blue
                  water-swirl sphere, and asked: "Can it be
                  more like this"): the water's character
                  turns toward the sphere — vivid azure, BOLD
                  white foamy swirl curls, droplet energy.
                  The sphere is watermarked stock, character
                  only: its palette was measured (base
                  (41,97,142), deep navy (5,27,52), sky
                  (132,183,221), foam (191,234,255)) and our
                  own field's luminance was re-dressed
                  through it, the foam swirls drawn bold —
                  a soft under-glow and a bright crest in
                  the foam tone, with droplet speckle — so
                  the curls read as foam, not pale tint. No
                  pixel of the sphere is in any asset. Fresh
                  addresses per the cache law: disc and hero
                  wear map-sea-swirl-2026-12-04.webp, the
                  panel map-sea-us-swirl-2026-12-04.webp,
                  the legend strip map-sea-strip-swirl-
                  2026-12-04.webp. The preserve rule is
                  re-proven a fourth time (0 differing
                  pixels, disc land and panel states alike);
                  the lights keep the ground they have
                  always had — the preserve band under every
                  land is untouched by the foam.
                  THE BLUE PASS (Dec 4, 2026, later still —
                  Jason: "make the water in the app on all
                  surfaces it shows up a bit more on the blue
                  side than green"): the same v2 build with
                  every harvested patch and palette tone
                  hue-rotated +30 degrees — the painting's
                  base (42,82,71), hue ~164, lands at
                  (42,73,82), hue ~194: a clear azure-teal,
                  more blue than green, with the painting's
                  pooling, pale swirls, fringe, speckle and
                  grain carried whole. All surfaces take it,
                  at fresh addresses per the cache law: disc
                  and hero slide wear map-sea-blue-2026-12-04
                  .webp, the panel map-sea-us-blue-2026-12-04
                  .webp, the legend strip map-sea-strip-blue-
                  2026-12-04.webp. The preserve rule is
                  re-proven for the third time: 0 differing
                  pixels over the eroded land mask on the
                  disc, 0 over the eroded states mask in the
                  panel — no country and no state moved or
                  changed color.
                  THE MERGE PASS (Dec 4, 2026, later still —
                  Jason: "Lets try and merge these two styles
                  and make for a more transparent looking
                  water that actually looks like real water"):
                  the painting's teal and the sphere's azure
                  are blended tone for tone into one water,
                  and the field is rebuilt to read as water
                  you look INTO, not a painting of it — the
                  sea is graded by its distance from the
                  nearest coast (glassy light shallows at the
                  shores, the body deepening offshore),
                  broad soft sheets of light and clustered
                  sun-glitter ride it the way light lives in
                  clear water, the pooling rides quieter, and
                  the sphere's foam curls stay on as accents
                  only. Fresh addresses per the cache law:
                  disc and hero wear map-sea-real-2026-12-04
                  .webp, the panel map-sea-us-real-2026-12-04
                  .webp, the legend strip map-sea-strip-real-
                  2026-12-04.webp. The preserve rule is
                  re-proven a fifth time: 0 differing pixels
                  over the eroded land mask on the disc, 0
                  over the eroded states mask in the panel —
                  the lights keep the ground they have always
                  had, and the life in the water swims over
                  the new sea unchanged.
                  THE REAL WATER (Dec 4, 2026, last of the
                  day — Jason asked what the map would look
                  like with actual water footage, watched the
                  proofs, and ruled: "all that stuff that we
                  add just makes the real water look fake" —
                  and of the deep water, "lets try it — the
                  water"): the painted sea retires. The disc's
                  water is now real footage of the sea, as
                  shot — no grade, no blend, no painted base
                  — slowed to one-fifth speed and looped
                  (see lib/sea-assets.ts; the live water is
                  Polina's deep sea, Pexels 6788539, and the
                  Lamb surf stands ready beside it). It plays
                  inside this clip, in the disc's own
                  coordinates, under the true land and every
                  light; the land itself is untouched — the
                  same path, the same scale, the same marks
                  in the same places — only the ground under
                  the translucent earth is alive now, and the
                  earth breathes faintly where the water
                  moves beneath it, as the deep proof showed
                  it would. The life in the water swims over
                  the real sea unchanged, and a true frame of
                  the footage stands as the still wherever
                  motion cannot. The preserve rule's long
                  reign ends with honor: it guarded the land
                  through every painted pass, and the land it
                  guarded is the land that stands. */}
              {/* the sea's gradient (hb-sea) and the disc's
                  face clip (hb-disc-face) live in the underlay
                  SVG above this one now (Dec 12, 2026, the iOS
                  fix — see the sea sandwich note there); the
                  long sea story above still tells their whole
                  history, and their painters moved with them. */}
              {/* the breathing shores' sea mask (Dec 4,
                  2026): a white disc with the land itself
                  cut black, so the shore shimmer can only
                  ever paint water. A mask's shapes are read
                  in the user space of the element that
                  wears it — the scaled map group, where
                  world.land's own coordinates live — so
                  the cut follows the displayed coastlines
                  exactly, at every zoom */}
              <mask id="hb-sea-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">
                <circle cx="500" cy="500" r="497" fill="#fff" />
                <path d={world.land} fill="#000" fillRule="evenodd" />
              </mask>
              {/* the shores' softening — a wide blur, so
                  the shimmer reads as a breath of light on
                  the water, never as a drawn line */}
              <filter id="hb-shore-soft">
                <feGaussianBlur stdDeviation="3.5" />
              </filter>
              {/* the hit edge's softening (Dec 4, 2026) —
                  a much lighter blur, so the wash's bright
                  contact line stays a line: light where the
                  water meets the land, not a smear */}
              <filter id="hb-shore-edge">
                <feGaussianBlur stdDeviation="1.1" />
              </filter>
            </defs>
            {/* the disc's rim — a soft ring holding the world
                (lifted a touch, 0.18 → 0.25, in the Nov 1, 2026
                presence pass below, so the disc reads as a disc
                at phone width) */}
            {/* the sea itself — gradient, still, and the
                living footage — paints in the underlay SVG
                and the HTML layer beneath this SVG now
                (Dec 12, 2026, the iOS fix; the sea's whole
                story still lives in the note in defs above
                and in lib/sea-assets.ts). This SVG carries
                the rim and the world above the water. */}
            <circle
              cx="500"
              cy="500"
              r="490"
              fill="none"
              stroke="#e8d9ae"
              strokeWidth="1"
              opacity="0.25"
            />
            {/* The map group — every layer of the world itself
                (land, lights, embers, hearts) inside ONE wrapper,
                scaled a tad up about the disc's center (MAP_SCALE,
                Jason, Oct 27, 2026) so the Earth reads clearer on
                mobile. The rim circles above stay unscaled: they
                are the frame. Because the scale wraps all layers
                together, no light can drift off its geography. */}
            <g
              transform={`translate(500 500) scale(${MAP_SCALE}) translate(-500 -500)`}
            >
            {/* ground layer — the world, soft and translucent.
                Color pass (Jason, Oct 27, 2026): the land's
                presence raised (fill 0.13 → 0.22, stroke 0.12 →
                0.20, same cream) so the world reads as a place,
                not a whisper — and held there on purpose: the
                faintest ember silhouette layers its gold over
                this land and stays clearly warmer and brighter,
                so unlit land never competes with an ember.
                Presence pass (Jason, Nov 1, 2026): fill 0.22 →
                0.28, stroke 0.20 → 0.40 at width 0.6 → 0.8 — at
                phone width a country is made out mostly by its
                border, so the borders carry this pass. The guard
                above still holds: 0.28 stays under the faintest
                gold light's base (silhouetteFill starts at 0.30),
                and an ember's gold layers over this cream exactly
                as before — rendering presence only; no mark is
                added, moved, or changed.
                DARK EARTH PASS (third pass, Nov 1, 2026 — Jason,
                with the new ocean on his phone: "make the land
                darker so that when our lights show up it really
                pops"): the ground trades the pale parchment for
                a deep olive-brown earth, #5f5430 — the parchment
                family darkened, warm, never grey or black — at
                fill 0.78, the pale parchment surviving only in
                the border stroke (0.42) so countries still draw
                their own outlines on the dark ground. Measured
                before it shipped, the pass-2 way (every mark
                composited at its real values over the old land
                and the new): the land itself darkens ~15 L*
                points (53 → 36 over mid-water) and separates
                from the sea FAR better than the pale land did
                (ΔE ~14 → ~30 at every stop — warm earth against
                blue water), so unlit land reads as land more
                surely than before. The lights' POP is luminance:
                the faintest chapter light's contrast against
                its ground rises 1.26 → 1.60, a full light's
                1.63 → 2.53, a light's bright core 3.64 → 6.71,
                and the gold now renders true gold instead of a
                blue-washed tint. The faint marks were the risk
                and were checked hardest: the ember's fill holds
                its separation (ΔE 6.0 → 6.2, its rim 12.5 →
                14.6 and up), kindling's fill actually gains
                (13.6 → 18.3), the purples and the deep tier
                gain wide, the watch trace nearly doubles
                (23.6 → 47.9) — NO mark needed strengthening,
                and no light, fill, or count changed: the data
                encodings are untouched, only the ground under
                them darkened. The hero slide and the closer
                look wear the same earth, so the page is one
                world. */}
            {/* LAND IS SOLID (Jason, Dec 4, 2026, on the live
                real water: "dont allow it to be seen through the
                actual map land" — and, seeing it live: "Right now
                we can see the water through the land"). The 0.78
                fill was a painted-sea-era grade; under moving
                footage it let the sea breathe through every
                country. The land now renders FULLY OPAQUE — the
                same earth color at full strength — and no sea,
                painted or real, illustrated or not, ever shows
                through a country again. */}
            <path
              d={world.land}
              fill="#5f5430"
              fillRule="evenodd"
              stroke="#e8d9ae"
              strokeWidth="0.8"
              strokeOpacity="0.42"
            />
            {/* BREATHING SHORES (Dec 4, 2026 — one of the
                five life additions Jason approved whole
                that day): a soft shimmer that slowly laps
                along the coastlines, on the WATER side
                only. The land path is stroked wide and
                pale and blurred soft, and the whole group
                wears the sea mask (see defs), which cuts
                every pixel that would fall on a country —
                the land itself can never brighten; only
                the water at its edge breathes. It rides
                inside the map group so the mask and the
                coastlines share the group's own scaled
                geometry, under every light and ring, and
                it wears the hb-life class, so it stills
                with the creatures for reduced-motion
                readers and rests with the disc's SMIL
                clock while the tab is hidden. One slow
                breath, eighteen seconds, at a whisper's
                opacity — the sea alive between creature
                events, never a change on the land.
                THE LAP (Dec 4, 2026, with the real water):
                the breath deepens one honest notch toward
                a gentle lap — the shimmer a touch wider
                (7 → 9), a touch whiter (#cfe8dc →
                #e8f5ee), its peak raised (0.13 → 0.22) —
                because the shore character belongs where
                OUR land actually is, and only this layer
                knows where that is: a shoreline texture
                in the footage itself would carry a foreign
                beach across the open sea. Still masked to
                the water side, still one slow breath, still
                never a change on the land.
                THE HIT (Dec 4, 2026 — Jason: "anywhere the
                water hits the land it looks like it hits
                the land — can we create that effect or too
                hard?" and then, "I dont think u can do
                it"): the breath becomes a WASH, in two
                strokes of the same land path on a ten-second
                lap cycle. The BODY swells and thins —
                stroke 7 → 11.5 → 7, opacity breathing with
                it — the water arriving and pulling back.
                The EDGE is a thin, brighter line (stroke 3,
                barely blurred) that stays dark while the
                wash gathers, flashes soft at the moment of
                contact, and fades as the water retreats:
                the hit itself, drawn as light on the exact
                coastline. Not a physics sim — a stylized
                wash that reads, at map scale, as water
                meeting land. Restrained per Jason's
                less-white word the same day: a soft pale
                edge, never foam, never white spread. The
                mask is unchanged, so the land still never
                changes — only the water at its edge moves,
                and both strokes still with the hb-life
                class for reduced-motion readers and rest
                with the disc's SMIL clock in a hidden tab. */}
            <g className="hb-life" aria-hidden="true" mask="url(#hb-sea-mask)">
              <path
                d={world.land}
                fill="none"
                stroke="#e8f5ee"
                strokeWidth="7"
                strokeLinejoin="round"
                filter="url(#hb-shore-soft)"
                opacity="0.07"
              >
                <animate attributeName="stroke-width" dur="10s" repeatCount="indefinite"
                  values="7;7;11.5;8;7" keyTimes="0;0.18;0.5;0.78;1" calcMode="linear" />
                <animate attributeName="opacity" dur="10s" repeatCount="indefinite"
                  values="0.07;0.07;0.17;0.10;0.07" keyTimes="0;0.18;0.5;0.78;1" calcMode="linear" />
              </path>
              <path
                d={world.land}
                fill="none"
                stroke="#f4faf3"
                strokeWidth="3"
                strokeLinejoin="round"
                filter="url(#hb-shore-edge)"
                opacity="0"
              >
                <animate attributeName="opacity" dur="10s" repeatCount="indefinite"
                  values="0;0;0.32;0.10;0" keyTimes="0;0.34;0.55;0.8;1" calcMode="linear" />
              </path>
            </g>
            {/* (No vine overlay — v3.1.3 removed it under Jason's
                rule "if they stay they should look like what they
                are": the one permitted redesign, tapered filled
                ribbons with forks and tendrils, still read as
                blades / a pinwheel rather than unmistakably as a
                grapevine, so the overlay was deleted and the disc
                is a pure map. See HEARTBEAT.md.) */}
            {/* lit countries — the nation itself, in its own shape:
                a soft outer glow, then the golden fill, breathing.
                EMBER countries (v3.1.1 — the country has recorded
                subdivisions in this set) render instead as a faint,
                still fill at one fixed low opacity: no glow layer,
                no breathing. The light in them belongs to their
                subdivisions, drawn next. OPENS-ONLY countries
                (Oct 27, 2026) wear that same ember treatment —
                tierOf(c) !== "full" — with their own honest title:
                the app was opened there, nothing read or heard
                yet; their RIM brightens with visits (Jason's rim
                rule, Oct 27) while the v3.1.1 ember beside them
                keeps its flat, faint outline exactly as before. */}
            {/* STILL KNOCKING (Oct 30, 2026) — a soft purple
                glow for a place whose shown day brought a
                hundred or more visits, drawn FIRST among the
                marks, under the lights themselves: gold keeps
                a place's inside, purple blooms past its border
                as a halo around the light. Any chapter state
                wears it — a kindled ember's red inside the
                purple, a hundredfold light's gold ring inside
                it too — and it is STEADY: no .hb-glow, no
                breathing, a kept sign for the day. STATE BY
                STATE (Jason's correction, Oct 30, 2026): a
                divided country never wears it on its summed
                visits (countryStillKnockingOn) — its states
                wear their own below; only a country with no
                subdivisions in the record glows as a country. */}
            {/* THE PRAYER LIGHT (Nov 2, 2026) — the candle for
                the Philippines, drawn first among the marks,
                under every light: it is not a light earned by
                a count but a prayer kept for a place, so it
                rests beneath the day's activity and never
                competes with it. It stands only while the
                Philippines has recorded no chapter activity
                anywhere in the record (the decision block
                above); on the first day the Word is opened
                there, the answered mark at the end of this
                group takes its place for that day. */}
            {prayerLightOn && phGeo ? (
              <PrayerLightMark
                d={phGeo.path}
                cx={phGeo.cx}
                cy={phGeo.cy}
                label={prayerLightTitle}
              />
            ) : null}
            {/* THE CHOSEN PLACE'S CANDLE (Nov 5, 2026) —
                Sudan, drawn with the Philippines candle and
                under the same discipline: not a count, it
                rests beneath the day's activity, and it
                gives way for good the first day the Word
                is opened there. */}
            {chosenCandleOn && chosenGeo ? (
              <PrayerLightMark
                d={chosenGeo.path}
                cx={chosenGeo.cx}
                cy={chosenGeo.cy}
                label={chosenPrayerTitle}
              />
            ) : null}
            {/* THE PRAYER HANDS, REMOVED FROM THE DISC
                (Nov 12, 2026 — Jason's ruling): the hands
                were blocking the view of the places where
                people are actually reading, so their
                rendering is off until it is rethought.
                The knocking record itself still stands —
                only the drawing is gone. */}
            {/* THE UNSAID DEEP TIER (Oct 30, 2026; re-ruled
                Nov 4, 2026) — drawn before every other glow,
                under all the lights: a divided country whose
                shown day brought two hundred or more visits
                in all, in the deep purple
                (StillKnockingDeepGlowMark), worn as an outer
                halo on the country's outside with a dimmer
                light within. It has no title
                and no text anywhere speaks it — the color is
                the whole statement, as Jason ruled. */}
            {mapRows.map((c) =>
              countryStillKnockingDeepSignOn(c) ? (
                c.geo ? (
                  <StillKnockingDeepGlowMark
                    key={`knocking-deep-${c.code}`}
                    idKey={`disc-${c.code}`}
                    d={c.geo.path}
                    filterId="hb-soft"
                  />
                ) : c.centroid ? (
                  <StillKnockingDeepGlowMark
                    key={`knocking-deep-${c.code}`}
                    idKey={`disc-${c.code}`}
                    cx={c.centroid.cx}
                    cy={c.centroid.cy}
                    r={lightRadius(c.total) * 2.1 + 6}
                    filterId="hb-soft"
                  />
                ) : null
              ) : null
            )}
            {mapRows.map((c) =>
              countryStillKnockingSignOn(c) ? (
                c.geo ? (
                  <StillKnockingGlowMark
                    key={`knocking-${c.code}`}
                    d={c.geo.path}
                    label={stillKnockingTitle(c.name)}
                    filterId="hb-soft"
                  />
                ) : c.centroid ? (
                  <StillKnockingGlowMark
                    key={`knocking-${c.code}`}
                    cx={c.centroid.cx}
                    cy={c.centroid.cy}
                    r={lightRadius(c.total) * 2.1 + 6}
                    label={stillKnockingTitle(c.name)}
                    filterId="hb-soft"
                  />
                ) : null
              ) : null
            )}
            {/* A subdivision's glow, WITHIN BORDERS (Oct 30,
                2026, Jason's ruling — see StillKnocking
                GlowMark's note): the state's own shape filled
                with the purple, unblurred, under the lights;
                its readable sign — the purple inner trace —
                is drawn in its own layer above the lights.
                No halo: the purple claims only the ground the
                state itself covers. */}
            {shownSubdivisions.map((s) =>
              subStillKnockingOn(s) && s.geo ? (
                <StillKnockingGlowMark
                  key={`knocking-${s.code}`}
                  d={s.geo.path}
                  withinBorders
                  label={stillKnockingTitle(s.name)}
                  filterId="hb-soft"
                />
              ) : null
            )}
            {mapRows.map((c, i) =>
              c.geo ? (
                tierOf(c) !== "full" ? (
                  <g key={`sil-${c.code}`}>
                    <title>
                      {tierOf(c) === "open" ? openPhrase(c) : emberPhrase(c)}
                      {kindledClause(c)}
                      {countryStillKnockingClause(c)}
                      {countryWatchHeartOn(c) ? watchTitle(c) : ""}
                    </title>
                    <path
                      d={c.geo.path}
                      fill={kindled(c) ? KINDLING_FILL : "#e4b95c"}
                      fillRule="evenodd"
                      fillOpacity={
                        kindled(c)
                          ? KINDLING_FILL_OPACITY
                          : tierOf(c) === "open"
                            ? emberOpacityForOpens(allTimeOpensOf(c))
                            : EMBER_FILL_OPACITY
                      }
                      stroke={kindled(c) ? KINDLING_RIM : "#ffe1a1"}
                      strokeWidth={tierOf(c) === "open" ? 1.1 : 0.8}
                      strokeOpacity={
                        kindled(c)
                          ? EMBER_STROKE_MAX_OPACITY
                          : tierOf(c) === "open"
                            ? emberStrokeForOpens(allTimeOpensOf(c))
                            : 0.25
                      }
                    />
                  </g>
                ) : (
                  <g
                    key={`sil-${c.code}`}
                    className="hb-glow"
                    style={{ animationDelay: `${(i % 5) * 0.9}s` }}
                  >
                    <title>
                      {mapPhrase(c)}
                      {countryWatchHeartOn(c) ? watchTitle(c) : ""}
                    </title>
                    <path
                      d={c.geo.path}
                      fill="#e4b95c"
                      fillRule="evenodd"
                      opacity={silhouetteGlow(c.total)}
                      filter="url(#hb-soft)"
                    />
                    <path
                      d={c.geo.path}
                      fill="#e4b95c"
                      fillRule="evenodd"
                      fillOpacity={silhouetteFill(c.total)}
                      stroke="#ffe1a1"
                      strokeWidth="0.8"
                      strokeOpacity="0.5"
                    />
                  </g>
                )
              ) : null
            )}
            {/* lit subdivisions — the first-level regions carrying
                counts in the SHOWN set (today's, or the browsed
                day's) light in their own shapes at FULL treatment
                (v3.1; ISO 3166-2 keying, the US states today): glow,
                fill, breathing — and, since v3.1.1, their own bright
                hearts, because the finest recorded geography wins
                the light. Their country rests behind them as an
                ember and shows no heart of its own. A subdivision
                whose shown counts are OPENS ONLY (Oct 27, 2026)
                renders as an ember instead — faint and steady,
                no glow, no heart — in the branch below. */}
            {shownSubdivisions.map((s, i) =>
              s.geo ? (
                s.total > 0 ? (
                <g
                  key={`sub-${s.code}`}
                  className="hb-glow"
                  style={{ animationDelay: `${((i + 2) % 5) * 0.9}s` }}
                >
                  <title>
                    {subdivisionPhrase(s)}
                    {subHaloOn(s)
                      ? " — book finished here today; a green ring marks it"
                      : ""}
                    {subTwofoldOn(s)
                      ? ` — two hundred chapters read or heard here ${shownWhen}; two gold rings mark it`
                      : subHundredfoldOn(s)
                        ? ` — the hundredfold: a hundred chapters read or heard here ${shownWhen}; a gold ring marks it`
                        : ""}
                    {stillKnockingClause(s)}
                    {watchHonorFragment(watchHonorOn(s.code))}
                    {watchTitle(s)}
                  </title>
                  <path
                    d={s.geo.path}
                    fill="#ffdf8a"
                    fillRule="evenodd"
                    opacity={subdivisionGlow(s.total)}
                    filter="url(#hb-soft)"
                  />
                  <path
                    d={s.geo.path}
                    fill="#ffdf8a"
                    fillRule="evenodd"
                    fillOpacity={subdivisionFill(s.total)}
                    stroke="#ffe9b0"
                    strokeWidth="0.7"
                    strokeOpacity="0.55"
                  />
                  {/* the subdivision's heart does not sit
                      here — it rides the heads layer below, at
                      this very center: every light rests at
                      its true home (Dec 1, 2026 — the lift
                      retired the same day it was built) */}
                </g>
                ) : (
                  // OPENS-ONLY subdivision (Oct 27, 2026): the
                  // ember treatment in the subdivision's own
                  // shape — one faint, steady fill; no glow
                  // layer, no breathing, no heart. Its RIM
                  // brightens with visits (Jason's rim rule,
                  // Oct 27): the outline traces the shape
                  // steadily, brighter as the visits gather.
                  <g key={`sub-${s.code}`}>
                    <title>
                      {s.opens > 0
                        ? subdivisionOpenPhrase(s) + kindledClause(s) + stillKnockingClause(s) + watchHonorFragment(watchHonorOn(s.code)) + watchTitle(s)
                        : `${s.name} — a video was watched here ${shownWhen}; it rests as a faint ember, glowing a little brighter with visits, its rim brightening too${kindledClause(s)}${stillKnockingClause(s)}${watchHonorFragment(watchHonorOn(s.code))}`}
                    </title>
                    <path
                      d={s.geo.path}
                      fill={kindled(s) ? KINDLING_FILL : "#ffdf8a"}
                      fillRule="evenodd"
                      fillOpacity={
                        kindled(s)
                          ? KINDLING_FILL_OPACITY
                          : emberOpacityForOpens(allTimeOpensOfSubdivision(s))
                      }
                      stroke={kindled(s) ? KINDLING_RIM : "#ffe9b0"}
                      strokeWidth="1.0"
                      strokeOpacity={
                        kindled(s)
                          ? EMBER_STROKE_MAX_OPACITY
                          : emberStrokeForOpens(allTimeOpensOfSubdivision(s))
                      }
                    />
                  </g>
                )
              ) : null
            )}
            {/* THE STILL-KNOCKING INNER TRACES (Oct 30,
                2026, third drawing; widened to a FRAME in
                the fourth, phone-first — see StillKnocking
                TraceMark's note) — each knocking state's
                purple frame just INSIDE its border, drawn
                here: ABOVE the gold light fills just
                rendered (nothing washes it, so the purple
                is the legend's purple at full strength) and
                in its own layer below the hearts, the blue
                traces, and the rings. The blue watch trace
                hugs the border (its core 0→1.5 in); this
                frame stands deeper (full-strength core
                3→6 in, graded band to 7 in) — the two
                share no ground and read as separate marks
                where a place has earned both. The
                hundredfold gold and ivory rings rest
                OUTSIDE the state's line, untouched. */}
            {shownSubdivisions.map((s) =>
              subStillKnockingOn(s) && s.geo ? (
                <StillKnockingTraceMark
                  key={`knocking-trace-${s.code}`}
                  idKey={s.code}
                  d={s.geo.path}
                />
              ) : null
            )}
            {/* THE STEMS — RETIRED (Dec 1, 2026, Jason's
                settled ruling): the stems tethered the lifted
                heads to their true points for the one day the
                lift stood. The lift is retired entire — no
                lifted heads, no stems, for any place — and
                every head below is drawn at its place's own
                heart, where it was earned. */}
            {/* THE SUBDIVISION HEADS — each lit subdivision's
                heart (halo and core, breathing on the same
                delay as its silhouette) drawn at its own
                center; the silhouette group above keeps the
                place's title and its fill. */}
            {shownSubdivisions.map((s, i) => {
              if (!s.geo || s.total <= 0) return null;
              const hx = s.heart?.cx ?? s.geo.cx;
              const hy = s.heart?.cy ?? s.geo.cy;
              return (
                <g
                  key={`head-${s.code}`}
                  className="hb-glow"
                  style={{ animationDelay: `${((i + 2) % 5) * 0.9}s` }}
                  aria-hidden="true"
                >
                  <circle cx={hx} cy={hy} r="6.5" fill="#ffdf8a" opacity="0.3" />
                  <circle cx={hx} cy={hy} r="2.6" fill="#fff3c4" />
                </g>
              );
            })}
            {/* country hearts — a small bright core at each lit
                country's center; for a counted country with no
                polygon, the heart carries a fuller halo and ring
                (the centroid-light fallback). An EMBER country
                (v3.1.1) shows NO heart: its subdivisions hold the
                hearts now. An OPENS-ONLY country (Oct 27, 2026)
                shows no heart either — it rests as the same faint
                disc an ember country leaves at a centroid.
                (Dec 1, 2026 — Jason's note: at phone size the
                hearts of the nearest neighbors merged into one
                light — the Netherlands and Belgium, whose hearts
                stood 6.4 units apart. The heart steps down a
                little (halo 7 → 5.2, core 3 → 2.3), and those two
                hearts rest a breath farther apart inside their
                own borders (lib/world-map.json), so two close
                lights read as two.)
                (Dec 1, 2026, later — Jason's eye again: the first
                step was too small to see. The heart steps down
                once more (halo 5.2 → 4.0, core 2.3 → 1.7), the
                Netherlands' heart walks up its own northern arm,
                and Belgium's rests lower in its south, so the two
                stand 11.1 units apart inside their own borders —
                two lights, with dark land between them.) */}
            {mapRows.map((c, i) => {
              if (!c.centroid) return null;
              if (tierOf(c) !== "full") {
                if (c.geo) return null;
                return (
                  <g key={`heart-${c.code}`}>
                    <title>
                      {tierOf(c) === "open" ? openPhrase(c) : emberPhrase(c)}
                      {kindledClause(c)}
                      {countryStillKnockingClause(c)}
                      {countryWatchHeartOn(c) ? watchTitle(c) : ""}
                    </title>
                    <circle
                      cx={c.centroid.cx}
                      cy={c.centroid.cy}
                      r={lightRadius(c.total)}
                      fill={kindled(c) ? KINDLING_FILL : "#e4b95c"}
                      fillOpacity={
                        kindled(c)
                          ? KINDLING_FILL_OPACITY
                          : tierOf(c) === "open"
                            ? emberOpacityForOpens(allTimeOpensOf(c))
                            : EMBER_FILL_OPACITY
                      }
                      stroke={
                        kindled(c)
                          ? KINDLING_RIM
                          : tierOf(c) === "open"
                            ? "#ffe1a1"
                            : "none"
                      }
                      strokeWidth={tierOf(c) === "open" || kindled(c) ? 1.2 : 0}
                      strokeOpacity={
                        kindled(c)
                          ? EMBER_STROKE_MAX_OPACITY
                          : tierOf(c) === "open"
                            ? emberStrokeForOpens(allTimeOpensOf(c))
                            : 0
                      }
                    />
                  </g>
                );
              }
              const r = lightRadius(c.total);
              const hd = c.centroid;
              return (
                <g
                  key={`heart-${c.code}`}
                  className="hb-glow"
                  style={{ animationDelay: `${(i % 5) * 0.9}s` }}
                >
                  <title>
                    {mapPhrase(c)}
                    {countryWatchHeartOn(c) ? watchTitle(c) : ""}
                  </title>
                  {c.geo ? (
                    <>
                      <circle cx={hd.cx} cy={hd.cy} r="4.0" fill="#e4b95c" opacity="0.25" />
                      <circle cx={hd.cx} cy={hd.cy} r="1.7" fill="#f6d47c" />
                    </>
                  ) : (
                    <>
                      <circle cx={hd.cx} cy={hd.cy} r={r * 2.1} fill="#e4b95c" opacity="0.16" />
                      <circle
                        cx={hd.cx}
                        cy={hd.cy}
                        r={r}
                        fill="#e4b95c"
                        fillOpacity="0.30"
                        stroke="#ffe1a1"
                        strokeWidth="1"
                        strokeOpacity="0.85"
                      />
                      <circle cx={hd.cx} cy={hd.cy} r={Math.max(2.2, r * 0.5)} fill="#f6d47c" />
                    </>
                  )}
                </g>
              );
            })}
            {/* THE BLUE INNER TRACES (Oct 29, 2026) — a video
                watched in the app traces the watcher's place
                for the shown day: a pale screen-blue outline
                just inside the place's own border (Jason's
                design — the trace IS the place, so it can never
                be mistaken for another). The finest geography
                carries it, as it carries the light: a
                subdivision's trace stands for its country's
                watches; the country's own trace stands only
                when no shown subdivision carries one. A place
                with watches but no chapters keeps its ember (or
                its quiet land) — the trace is its only bright
                mark, and it never makes a light. Drawn before
                the ivory rings, so a ring for the day still
                rests outside everything it honors. */}
            {shownSubdivisions.map((s) =>
              s.watches > 0 && s.geo ? (
                <WatchTraceMark
                  key={`watch-${s.code}`}
                  idKey={s.code}
                  d={s.geo.path}
                  label={`${s.name} — a blue inner trace: a video was watched here ${shownWhen}`}
                />
              ) : null
            )}
            {mapRows.map((c) =>
              countryWatchHeartOn(c) ? (
                c.geo ? (
                  <WatchTraceMark
                    key={`watch-${c.code}`}
                    idKey={c.code}
                    d={c.geo.path}
                    label={`${c.name} — a blue inner trace: a video was watched here ${shownWhen}`}
                  />
                ) : c.centroid ? (
                  <WatchTraceMark
                    key={`watch-${c.code}`}
                    idKey={c.code}
                    cx={c.centroid.cx}
                    cy={c.centroid.cy}
                    fallbackR={lightRadius(c.total) * 2.1 + 2}
                    label={`${c.name} — a blue inner trace: a video was watched here ${shownWhen}`}
                  />
                ) : null
              ) : null
            )}
            {/* THE TWOFOLD RING (Dec 1, 2026) — the second
                gold ring, drawn just before the hundredfold
                rings so its band stands OUTSIDE theirs: where
                a place's shown day brought two hundred or
                more chapters, two steady gold rings nest
                beyond the ivory — the hundredfold, twice —
                and a little "200" sits on the outer ring at
                its top, the line running through it. A
                country's second ring ENCOMPASSES it when one
                of its subdivisions bears the twofold
                (countryTwofoldOn), as the first ring does. */}
            {mapRows.map((c) =>
              countryTwofoldSignOn(c) ? (
                c.geo ? (
                  <TwofoldRingMark
                    key={`twofold-${c.code}`}
                    idKey={c.code}
                    d={c.geo.path}
                    label={twofoldTitle(c.name)}
                  />
                ) : c.centroid ? (
                  <TwofoldRingMark
                    key={`twofold-${c.code}`}
                    idKey={c.code}
                    cx={c.centroid.cx}
                    cy={c.centroid.cy}
                    r={lightRadius(c.total) * 2.1 + 16}
                    label={twofoldTitle(c.name)}
                  />
                ) : null
              ) : null
            )}
            {shownSubdivisions.map((s) =>
              subTwofoldOn(s) && s.geo ? (
                <TwofoldRingMark
                  key={`twofold-${s.code}`}
                  idKey={s.code}
                  d={s.geo.path}
                  label={twofoldTitle(s.name)}
                />
              ) : null
            )}
            {/* THE HUNDREDFOLD RING (Oct 30, 2026) — drawn just
                before the ivory rings, so where a place has
                earned both, the rings nest: ivory on the border
                for the book finished, gold beyond it for the
                hundred chapters. A steady gold ring around the
                mark of a place whose shown day brought a hundred
                or more chapters read or heard — around a
                silhouette, clipped to the shape's outside (the
                watch trace's mirror); around a centroid light,
                a circle beyond the ivory ring's own. A country's
                ring ENCOMPASSES it when one of its subdivisions
                wears the ring (countryHundredfoldOn — Jason's
                re-ruling, late Oct 31, 2026: both rings stand). */}
            {mapRows.map((c) =>
              countryHundredfoldSignOn(c) ? (
                c.geo ? (
                  <HundredfoldRingMark
                    key={`hundredfold-${c.code}`}
                    idKey={c.code}
                    d={c.geo.path}
                    label={hundredfoldTitle(c.name)}
                  />
                ) : c.centroid ? (
                  <HundredfoldRingMark
                    key={`hundredfold-${c.code}`}
                    idKey={c.code}
                    cx={c.centroid.cx}
                    cy={c.centroid.cy}
                    r={lightRadius(c.total) * 2.1 + 10}
                    label={hundredfoldTitle(c.name)}
                  />
                ) : null
              ) : null
            )}
            {shownSubdivisions.map((s) =>
              subHundredfoldOn(s) && s.geo ? (
                <HundredfoldRingMark
                  key={`hundredfold-${s.code}`}
                  idKey={s.code}
                  d={s.geo.path}
                  label={hundredfoldTitle(s.name)}
                />
              ) : null
            )}
            {/* THE BOOK RING (Oct 28, 2026; vine green since Nov 4, 2026) — drawn last, over
                the lights it honors: a soft vine-green ring traced
                around the mark of a place where a whole book of
                the Bible was finished TODAY — around a country's
                silhouette, around a subdivision's silhouette, or
                around a centroid light where the place has no
                silhouette. Two strokes give it its softness (a
                wide, faint pass under a narrower, clearer one),
                and it is STEADY: no .hb-glow, no breathing, no
                flare — a kept sign for the day, not an animation.
                A country's own ring steps back when one of its
                subdivisions wears the ring (countryBookHaloOn),
                as its light does. */}
            {mapRows.map((c) =>
              countryHaloOn(c) ? (
                c.geo ? (
                  <g key={`halo-${c.code}`}>
                    <title>{haloTitle(c.name)}</title>
                    <path
                      d={c.geo.path}
                      fill="none"
                      stroke="#aede59"
                      strokeWidth="2.3"
                      strokeOpacity="0.28"
                    />
                    <path
                      d={c.geo.path}
                      fill="none"
                      stroke="#aede59"
                      strokeWidth="1.0"
                      strokeOpacity="0.9"
                    />
                  </g>
                ) : c.centroid ? (
                  <g key={`halo-${c.code}`}>
                    <title>{haloTitle(c.name)}</title>
                    <circle
                      cx={c.centroid.cx}
                      cy={c.centroid.cy}
                      r={lightRadius(c.total) * 2.1 + 5}
                      fill="none"
                      stroke="#aede59"
                      strokeWidth="1.0"
                      strokeOpacity="0.9"
                    />
                  </g>
                ) : null
              ) : null
            )}
            {shownSubdivisions.map((s) =>
              subHaloOn(s) && s.geo ? (
                <g key={`halo-${s.code}`}>
                  <title>{haloTitle(s.name)}</title>
                  <path
                    d={s.geo.path}
                    fill="none"
                    stroke="#aede59"
                    strokeWidth="2.3"
                    strokeOpacity="0.28"
                  />
                  <path
                    d={s.geo.path}
                    fill="none"
                    stroke="#aede59"
                    strokeWidth="1.0"
                    strokeOpacity="0.9"
                  />
                </g>
              ) : null
            )}
            {/* THE WATCH HONOR (Nov 4, 2026) — drawn after the
                rings, against the lights it honors: a small
                blue play badge at the shoulder of the heart
                of every place whose shown day brought ten or
                more video watches — a country at its centroid,
                a subdivision at its own center. The set is
                watchHonorPlaces' own (the most specific places
                carry it), so a country and its subdivision
                never wear it for the same watches. Steady, as
                every honor is; it moves no light and claims
                no ground — a badge pinned at the place. */}
            {mapRows.map((c) =>
              watchHonorOn(c.code) && c.centroid ? (
                <WatchHonorMark
                  key={`watch-honor-${c.code}`}
                  cx={c.centroid.cx}
                  cy={c.centroid.cy}
                  label={watchHonorTitle(c.name)}
                />
              ) : null
            )}
            {shownSubdivisions.map((s) =>
              watchHonorOn(s.code) && s.geo ? (
                <WatchHonorMark
                  key={`watch-honor-${s.code}`}
                  cx={s.heart?.cx ?? s.geo.cx}
                  cy={s.heart?.cy ?? s.geo.cy}
                  label={watchHonorTitle(s.name)}
                />
              ) : null
            )}
            {/* THE BIBLE CROWN (Dec 20, 2026) — drawn with the
                honors, above the lights it crowns: a small
                white-gold crown seated over the heart of every
                place bibleCrownPlaces() names. NOT a day honor:
                the seats resolve against the vendored geography
                itself, not the shown day's rows, so the crown
                stands on the disc every day once earned — a
                finished Bible does not fade when the day turns.
                Steady, as every honor is; it moves no light and
                claims no ground — a crown kept at the place. */}
            {bibleCrownMarks.map((m) => (
              <BibleCrownMark
                key={`bible-crown-${m.code}`}
                cx={m.cx}
                cy={m.cy}
                label={`${m.name} — a reader finished the whole Bible`}
              />
            ))}
            {/* PRAYER ANSWERED (Nov 2, 2026) — drawn last,
                over the lights it celebrates, as the ivory
                rings are drawn over theirs: on the first day
                the Philippines records chapter activity, the
                candle gives way to the small answered ring at
                its heart for that day alone, and its name
                joins the answered line at the map's head.
                (The wide, radiant mark it wore until Dec 1,
                2026 — raised as a sun from Nov 5 — is retired:
                Jason ruled that it covered the map; the
                testimony now stands in words, and the place
                keeps only this small ring at home.) From the
                next day, only the ordinary marks remain. */}
            {prayerAnsweredToday && phGeo ? (
              <AnsweredHomeMark
                d={phGeo.path}
                cx={phGeo.cx}
                cy={phGeo.cy}
                label={prayerAnsweredTitle}
              />
            ) : null}
            {/* PRAYER ANSWERED, WIDENED (Nov 5, 2026) —
                the same small ring for every other prayed-for
                place on its first day of chapter activity:
                the knocking places whose first chapter
                landed today, and the chosen place if its
                day has come. A place known only by its
                center wears the ring a little wider, around
                the fuller light a centroid carries. */}
            {answeredPlaces.map((p) => (
              <AnsweredHomeMark
                key={`answered-${p.code}`}
                d={p.d}
                cx={p.cx}
                cy={p.cy}
                r={p.d ? 10.5 : 15}
                label={answeredPlaceTitle(p.name)}
              />
            ))}
            {chosenAnsweredToday && chosenGeo ? (
              <AnsweredHomeMark
                d={chosenGeo.path}
                cx={chosenGeo.cx}
                cy={chosenGeo.cy}
                label={chosenAnsweredTitle}
              />
            ) : null}
            </g>
            {/* LIFE IN THE WATER (Dec 4, 2026 — Jason: "little
                birds flying across every now and then, and a
                little whale pop up here and there, maybe a
                school of dolphins or fish or whatever — to make
                it look alive, just for the water"; later the
                same day: "make the birds show up more often
                and in different spots and be different types
                of birds as well and the dolphins and whale
                show up at more random spots too" — and five
                more of Judah's suggestions approved whole: the
                dive, a sea turtle, one fish leaping, sparkle
                trails behind the dolphins, breathing shores):
                ambient life, SEA ONLY by construction — every
                path and post stands in open ocean in the disc's
                own unscaled coordinates, measured against the
                displayed land (MAP_SCALE geometry) with wide
                margins from every coast, and nothing crosses a
                land, a light, or a ring. THE BIRDS are a small
                rotation, each kind on its own long cycle at its
                own phase, so a small crossing comes every
                little while and rarely two at once: the first
                gull trio over the Southern Ocean, a gull pair
                crossing back below it the other way, a tern
                over the north-west Pacific, a little flock
                over the west Pacific, a swift darting its arc.
                THE WHALE breathes at three posts — the deep
                south, the north Pacific, the Indian Ocean —
                and THE DOLPHINS arc at three — mid-Atlantic,
                Indian, south Pacific — each arc trailed by a
                faint sparkle, light on the water remembering
                them. (Dec 4, 2026, later: the sparkle trail is
                GONE at Jason's word — "maybe it can be water
                splash instead?" — and each arc now wears a
                small splash, a droplet crown and a ring, where
                it breaks out and where it goes back under;
                nothing trails behind the animal. See the
                dolphins' own note below.) A TURTLE breathes at one slow post in
                the west Pacific; a single FISH LEAPS at two
                posts, north and south; and now and then a
                BIRD over the north-west Pacific folds its
                wings and drops — one small ring, gone. THE
                EXIT RULE (Jason, Dec 4, 2026, later still:
                "we can kind of see the animations going back
                under the water before they disappear"): every
                creature's event ENDS with a visible going-
                under — the dolphins' arcs run a breath below
                the surface line and their fade waits until
                the arc completes; the whale's back sinks its
                full depth before any fade, its ripple closing
                over it last; the turtle sinks likewise; the
                leaping fish falls back to its ripple before
                it fades; the school shimmers DOWN as it goes;
                the dive's dart keeps descending under its
                splash ring. Nothing pops out or fades mid-air
                or mid-surface. The birds alone leave by air,
                off the disc's edge — except the dive, which
                goes under by design. (Dec 4, 2026, later
                still — Jason: "can the birds move more like
                birds?" — the flying birds now FLAP: each
                bird's wing shape cycles raised, pressed
                down, raised, in a short burst — flap, flap,
                flap — then holds the old glide shape a
                while, the way real birds cross a sky, with
                a small rise of the body on every
                downstroke. The flock's five beat out of
                time with one another, never in unison; the
                swift's burst is quicker and its glide
                longer; the dive's bird beats its wings as
                it hovers, then folds as it always did.
                Same parchment, same paths, same waters —
                only the wings learned to work.) (Dec 4, 2026,
                last: the ART upgrade — Jason held up the
                🐋 and asked why our whale did not look
                like that, and the dolphins too. The whale
                and the dolphins are now drawn WHOLE in
                the layer's parchment ink: a right-whale
                profile — great head, arched mouth line,
                eye, paddle flipper, long back, and the
                broad fluke as its own group at the tail
                stock, its spout moved over the blowhole
                — and bottlenose dolphins with beak,
                melon, dorsal fin, flipper, eye and
                fluke, the fluke likewise its own group,
                so the coming roll and flex have their
                parts ready. Every path, post, splash and
                timing stands as built; the turtle, the
                fish and the birds keep their art.) (Dec 4,
                2026, last: the MOTION pass — Jason: "lets
                do that for all of the animals on here —
                make the blank move like blanks," the birds'
                realism carried to every other creature.
                THE WHALE rolls on the whole profile the
                art upgrade drew: it rises a touch
                tail-down, levels as it breaks the surface,
                blows at the crest (the spout re-timed to
                the moment the back is fully up), then
                pitches head-down and glides forward as it
                sinks, the fluke group bending up at the
                tail stock — fluke clear last — before the
                whole animal slides under, the ripple
                closing over it. THE DOLPHINS flex the way
                dolphins move: the fluke group at the tail
                stock beats gently up and down through the
                whole arc, each animal a breath out of
                time with the others. THE TURTLE rows: two
                front flippers — new in the layer's ink at
                the shell's front corners — paddle in slow
                alternation, a stroke, a recovery, a
                glide, while the head rides steady. THE
                SCHOOL undulates: a bobbing wave runs
                through the fish from front to back while
                the whole school breathes, bunching and
                thinning — never a rigid block again. THE
                LEAPING FISH flexes through its arc, bent
                up, bent down, bent up as it flies. Same
                posts, same waters, same cadence, same
                exit rule over all of it.) (Dec 4, 2026,
                last: THE SEAL FLOE — Jason, delighted with
                the whale and the dolphins ("look
                awesome"), asked for "some little seals
                and or walruses jumping into the water
                from the ice wall and maybe some little
                made up islands that are not on the map
                already just made for the seals home."
                So the southern sea now holds ONE small
                ICE FLOE at (430,902) — a floe, never
                charted land: an irregular pale slab in
                the life layer only, carrying no light,
                no name, and no geography (the world-map
                geometry is untouched; the floe stands
                100+ units from the nearest coast in
                every direction, measured against the
                land paths, and its whole company keeps
                inside the disc's face). Hauled out on
                it: ONE WALRUS (tusks and bulk carry it)
                resting at the west end, lifting its head
                now and then to look about and settling
                again; ONE SEAL resting amidships,
                turning its head once in a while; ONE
                SEAL at the east end who is the jumper —
                on its own sparse round it rouses,
                shuffles to the edge, dives nose-first
                with the dolphins' own splash, porpoises
                twice on a short swim east, then sinks
                and is gone, the exit rule over it as
                over all the rest; and ONE PUP who hauls
                out at the floe's front lip between
                dives, rests a while in the sun of the
                lamp-grade, and slips back under. Four
                long cycles (190 / 140 / 95 / 150
                seconds), four phases, never in unison —
                a home, not a show. REMOVED THE SAME
                DAY on Jason's word (Dec 4, 2026, 16:30:
                "ok lose the walrus and seal island
                idea") — the whole tableau, floe and
                company together, taken back out; the
                layer stands as it stood before it:
                whale, dolphins, turtle, school, leaping
                fish and birds, nothing else moved. And
                the same conversation's clarification
                (Dec 4, 2026, 16:31) kept the SEALS, in
                a new place — no island, no walrus: TWO
                SEALS now perch on a thin lip of ice at
                the disc's southern rim, in this layer
                only, so at reading distance they sit
                on the ice wall's own top edge — one
                rests there, turning its head now and
                then; the other, on a slower round,
                tips off the wall, dives into the
                southern sea with the dolphins' splash,
                porpoises twice, and goes under, the
                exit rule over it as over all the rest.
                See THE WALL SEALS at the layer's end.) The
                BREATHING SHORES ride with the land layer (see
                there): they had to be masked to the sea in
                the map's own scaled geometry. A whisper,
                never a show — the map's testimony stays the
                subject. No assets, no animation library:
                SMIL transforms only, paused while the tab is
                hidden (the effect above), and readers who ask
                for reduced motion get still water (the style
                tag inside). The closer-look panel and the
                legend stay still: the panel's sea is a narrow
                shore-hugging band where a crossing would clip
                the states, and the legend is print. */}
            <g id="hb-life" className="hb-life" aria-hidden="true">
              <style>{`@media (prefers-reduced-motion: reduce){.hb-life{display:none}}`}</style>
              {/* the gulls — three, crossing the Southern Ocean
                  (the first life, as built; their wings flap
                  now — a burst of three beats, a rise on every
                  downstroke, then a glide, each bird a breath
                  out of time with the others) */}
              <g opacity="0">
                <animate attributeName="opacity" dur="38s" repeatCount="indefinite"
                  values="0;0;0.8;0.8;0;0" keyTimes="0;0.05;0.09;0.23;0.27;1" />
                <g>
                  <animateMotion dur="38s" repeatCount="indefinite"
                    path="M 25,940 C 300,918 700,928 975,880"
                    keyPoints="0;0;1;1" keyTimes="0;0.05;0.27;1" calcMode="linear" />
                  <g stroke="#f6efdb" strokeWidth="2.1" fill="none" strokeLinecap="round">
                    <g>
                      <animateTransform attributeName="transform" type="translate"
                        values="0 0;0 0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.7;0 0"
                        keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1"
                        dur="3.4s" repeatCount="indefinite" />
                      <path d="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0">
                        <animate attributeName="d" dur="3.4s" repeatCount="indefinite"
                          values="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0"
                          keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1" />
                      </path>
                    </g>
                    <g transform="translate(27,-9) scale(0.8)">
                      <g>
                      <animateTransform attributeName="transform" type="translate" begin="-1.2s"
                        values="0 0;0 0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.7;0 0"
                        keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1"
                        dur="3.4s" repeatCount="indefinite" />
                      <path d="M-8 0 Q-4 -3 0 0 Q4 -3 8 0">
                        <animate attributeName="d" dur="3.4s" begin="-1.2s" repeatCount="indefinite"
                          values="M-8 0 Q-4 -3 0 0 Q4 -3 8 0;M-8 -4.8 Q-4 -6 0 -0.8 Q4 -6 8 -4.8;M-8 4 Q-4 4.8 0 1.2 Q4 4.8 8 4;M-8 -4.8 Q-4 -6 0 -0.8 Q4 -6 8 -4.8;M-8 4 Q-4 4.8 0 1.2 Q4 4.8 8 4;M-8 -4.8 Q-4 -6 0 -0.8 Q4 -6 8 -4.8;M-8 4 Q-4 4.8 0 1.2 Q4 4.8 8 4;M-8 0 Q-4 -3 0 0 Q4 -3 8 0;M-8 0 Q-4 -3 0 0 Q4 -3 8 0"
                          keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1" />
                      </path>
                      </g>
                    </g>
                    <g transform="translate(-25,-6) scale(0.7)">
                      <g>
                      <animateTransform attributeName="transform" type="translate" begin="-2.1s"
                        values="0 0;0 0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.7;0 0"
                        keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1"
                        dur="3.4s" repeatCount="indefinite" />
                      <path d="M-8 0 Q-4 -3 0 0 Q4 -3 8 0">
                        <animate attributeName="d" dur="3.4s" begin="-2.1s" repeatCount="indefinite"
                          values="M-8 0 Q-4 -3 0 0 Q4 -3 8 0;M-8 -4.8 Q-4 -6 0 -0.8 Q4 -6 8 -4.8;M-8 4 Q-4 4.8 0 1.2 Q4 4.8 8 4;M-8 -4.8 Q-4 -6 0 -0.8 Q4 -6 8 -4.8;M-8 4 Q-4 4.8 0 1.2 Q4 4.8 8 4;M-8 -4.8 Q-4 -6 0 -0.8 Q4 -6 8 -4.8;M-8 4 Q-4 4.8 0 1.2 Q4 4.8 8 4;M-8 0 Q-4 -3 0 0 Q4 -3 8 0;M-8 0 Q-4 -3 0 0 Q4 -3 8 0"
                          keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1" />
                      </path>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
              {/* the gull pair — crossing back below the trio's
                  band, the other way, on the southern corridor's
                  west reach */}
              <g opacity="0">
                <animate attributeName="opacity" dur="74s" repeatCount="indefinite"
                  values="0;0;0.8;0.8;0;0" keyTimes="0;0.55;0.575;0.645;0.67;1" />
                <g>
                  <animateMotion dur="74s" repeatCount="indefinite"
                    path="M 560,930 C 470,912 350,912 238,884"
                    keyPoints="0;0;1;1" keyTimes="0;0.55;0.67;1" calcMode="linear" />
                  <g stroke="#f6efdb" strokeWidth="2.1" fill="none" strokeLinecap="round">
                    <g>
                      <animateTransform attributeName="transform" type="translate"
                        values="0 0;0 0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.7;0 0"
                        keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1"
                        dur="3.4s" repeatCount="indefinite" />
                      <path d="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0">
                        <animate attributeName="d" dur="3.4s" repeatCount="indefinite"
                          values="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0"
                          keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1" />
                      </path>
                    </g>
                    <g transform="translate(25,-8) scale(0.82)">
                      <g>
                      <animateTransform attributeName="transform" type="translate" begin="-1.6s"
                        values="0 0;0 0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.7;0 0"
                        keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1"
                        dur="3.4s" repeatCount="indefinite" />
                      <path d="M-8 0 Q-4 -3 0 0 Q4 -3 8 0">
                        <animate attributeName="d" dur="3.4s" begin="-1.6s" repeatCount="indefinite"
                          values="M-8 0 Q-4 -3 0 0 Q4 -3 8 0;M-8 -4.8 Q-4 -6 0 -0.8 Q4 -6 8 -4.8;M-8 4 Q-4 4.8 0 1.2 Q4 4.8 8 4;M-8 -4.8 Q-4 -6 0 -0.8 Q4 -6 8 -4.8;M-8 4 Q-4 4.8 0 1.2 Q4 4.8 8 4;M-8 -4.8 Q-4 -6 0 -0.8 Q4 -6 8 -4.8;M-8 4 Q-4 4.8 0 1.2 Q4 4.8 8 4;M-8 0 Q-4 -3 0 0 Q4 -3 8 0;M-8 0 Q-4 -3 0 0 Q4 -3 8 0"
                          keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1" />
                      </path>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
              {/* the tern — one slim bird, long wings and a
                  forked tail, over the north-west Pacific */}
              <g opacity="0">
                <animate attributeName="opacity" dur="101s" repeatCount="indefinite"
                  values="0;0;0.85;0.85;0;0" keyTimes="0;0.30;0.325;0.375;0.40;1" />
                <g>
                  <animateMotion dur="101s" repeatCount="indefinite"
                    path="M 75,330 C 160,262 262,222 388,205"
                    keyPoints="0;0;1;1" keyTimes="0;0.30;0.40;1" calcMode="linear" />
                  <g>
                    <animateTransform attributeName="transform" type="translate"
                      values="0 0;0 0.3;0 -1.3;0 -0.3;0 -1.3;0 -0.3;0 -1.3;0 -0.6;0 0"
                      keyTimes="0;0.08;0.18;0.28;0.38;0.48;0.58;0.68;1"
                      dur="2.8s" repeatCount="indefinite" />
                    <g stroke="#f6efdb" strokeWidth="1.9" fill="none" strokeLinecap="round">
                      <path d="M-14 0 Q-7 -2.4 -1.5 -0.5 Q0 0.2 1.5 -0.5 Q7 -2.4 14 0">
                        <animate attributeName="d" dur="2.8s" repeatCount="indefinite"
                          values="M-14 0 Q-7 -2.4 -1.5 -0.5 Q0 0.2 1.5 -0.5 Q7 -2.4 14 0;M-14 -6.5 Q-7 -7.5 -1.5 -1.2 Q0 -0.8 1.5 -1.2 Q7 -7.5 14 -6.5;M-14 5.5 Q-7 6.5 -1.5 0.6 Q0 1.2 1.5 0.6 Q7 6.5 14 5.5;M-14 -6.5 Q-7 -7.5 -1.5 -1.2 Q0 -0.8 1.5 -1.2 Q7 -7.5 14 -6.5;M-14 5.5 Q-7 6.5 -1.5 0.6 Q0 1.2 1.5 0.6 Q7 6.5 14 5.5;M-14 -6.5 Q-7 -7.5 -1.5 -1.2 Q0 -0.8 1.5 -1.2 Q7 -7.5 14 -6.5;M-14 5.5 Q-7 6.5 -1.5 0.6 Q0 1.2 1.5 0.6 Q7 6.5 14 5.5;M-14 0 Q-7 -2.4 -1.5 -0.5 Q0 0.2 1.5 -0.5 Q7 -2.4 14 0;M-14 0 Q-7 -2.4 -1.5 -0.5 Q0 0.2 1.5 -0.5 Q7 -2.4 14 0"
                          keyTimes="0;0.08;0.18;0.28;0.38;0.48;0.58;0.68;1" />
                      </path>
                      <path d="M-1.5 -0.5 L-5.5 3.8 M1.5 -0.5 L5 4" />
                    </g>
                  </g>
                </g>
              </g>
              {/* the flock — five small birds in a loose V,
                  slow over the west Pacific */}
              <g opacity="0">
                <animate attributeName="opacity" dur="119s" repeatCount="indefinite"
                  values="0;0;0.75;0.75;0;0" keyTimes="0;0.62;0.645;0.705;0.73;1" />
                <g>
                  <animateMotion dur="119s" repeatCount="indefinite"
                    path="M 58,478 C 116,440 182,434 252,406"
                    keyPoints="0;0;1;1" keyTimes="0;0.62;0.73;1" calcMode="linear" />
                  <g stroke="#f6efdb" strokeWidth="2" fill="none" strokeLinecap="round">
                    <g transform="scale(0.62)">
                      <g>
                      <animateTransform attributeName="transform" type="translate"
                        values="0 0;0 0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.7;0 0"
                        keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1"
                        dur="3.8s" repeatCount="indefinite" />
                      <path d="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0">
                        <animate attributeName="d" dur="3.8s" repeatCount="indefinite"
                          values="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0"
                          keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1" />
                      </path>
                      </g>
                    </g>
                    <g transform="translate(-16,-8) scale(0.55)">
                      <g>
                      <animateTransform attributeName="transform" type="translate" begin="-0.8s"
                        values="0 0;0 0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.7;0 0"
                        keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1"
                        dur="3.8s" repeatCount="indefinite" />
                      <path d="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0">
                        <animate attributeName="d" dur="3.8s" begin="-0.8s" repeatCount="indefinite"
                          values="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0"
                          keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1" />
                      </path>
                      </g>
                    </g>
                    <g transform="translate(-16,8) scale(0.55)">
                      <g>
                      <animateTransform attributeName="transform" type="translate" begin="-1.5s"
                        values="0 0;0 0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.7;0 0"
                        keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1"
                        dur="3.8s" repeatCount="indefinite" />
                      <path d="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0">
                        <animate attributeName="d" dur="3.8s" begin="-1.5s" repeatCount="indefinite"
                          values="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0"
                          keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1" />
                      </path>
                      </g>
                    </g>
                    <g transform="translate(-31,-15) scale(0.48)">
                      <g>
                      <animateTransform attributeName="transform" type="translate" begin="-2.3s"
                        values="0 0;0 0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.7;0 0"
                        keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1"
                        dur="3.8s" repeatCount="indefinite" />
                      <path d="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0">
                        <animate attributeName="d" dur="3.8s" begin="-2.3s" repeatCount="indefinite"
                          values="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0"
                          keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1" />
                      </path>
                      </g>
                    </g>
                    <g transform="translate(-31,15) scale(0.48)">
                      <g>
                      <animateTransform attributeName="transform" type="translate" begin="-3s"
                        values="0 0;0 0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.4;0 -1.5;0 -0.7;0 0"
                        keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1"
                        dur="3.8s" repeatCount="indefinite" />
                      <path d="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0">
                        <animate attributeName="d" dur="3.8s" begin="-3s" repeatCount="indefinite"
                          values="M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 -6 Q-5 -7.5 0 -1 Q5 -7.5 10 -6;M-10 5 Q-5 6 0 1.5 Q5 6 10 5;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0;M-10 0 Q-5 -3.8 0 0 Q5 -3.8 10 0"
                          keyTimes="0;0.07;0.16;0.25;0.34;0.43;0.52;0.62;1" />
                      </path>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
              {/* the swift — one small crescent, a fast dart
                  along its arc in the west Pacific */}
              <g opacity="0">
                <animate attributeName="opacity" dur="67s" repeatCount="indefinite"
                  values="0;0;0.85;0.85;0;0" keyTimes="0;0.42;0.435;0.475;0.49;1" />
                <g>
                  <animateMotion dur="67s" repeatCount="indefinite"
                    path="M 110,430 Q 165,385 235,428"
                    keyPoints="0;0;1;1" keyTimes="0;0.42;0.49;1" calcMode="linear" />
                  <g>
                    <animateTransform attributeName="transform" type="translate"
                      values="0 0;0 0.2;0 -1;0 0.2;0 -1;0 0.2;0 -1;0 0.2;0 -1;0 -0.5;0 0"
                      keyTimes="0;0.045;0.09;0.135;0.18;0.225;0.27;0.315;0.36;0.44;1"
                      dur="4.4s" repeatCount="indefinite" />
                    <path d="M-9 1.5 Q-4.5 -3.5 0 -0.8 Q4.5 -3.5 9 1.5" stroke="#f6efdb"
                      strokeWidth="1.8" fill="none" strokeLinecap="round">
                      <animate attributeName="d" dur="4.4s" repeatCount="indefinite"
                        values="M-9 1.5 Q-4.5 -3.5 0 -0.8 Q4.5 -3.5 9 1.5;M-9 -4.5 Q-4.5 -6.5 0 -1.2 Q4.5 -6.5 9 -4.5;M-9 5.5 Q-4.5 6 0 1.2 Q4.5 6 9 5.5;M-9 -4.5 Q-4.5 -6.5 0 -1.2 Q4.5 -6.5 9 -4.5;M-9 5.5 Q-4.5 6 0 1.2 Q4.5 6 9 5.5;M-9 -4.5 Q-4.5 -6.5 0 -1.2 Q4.5 -6.5 9 -4.5;M-9 5.5 Q-4.5 6 0 1.2 Q4.5 6 9 5.5;M-9 -4.5 Q-4.5 -6.5 0 -1.2 Q4.5 -6.5 9 -4.5;M-9 5.5 Q-4.5 6 0 1.2 Q4.5 6 9 5.5;M-9 1.5 Q-4.5 -3.5 0 -0.8 Q4.5 -3.5 9 1.5;M-9 1.5 Q-4.5 -3.5 0 -0.8 Q4.5 -3.5 9 1.5"
                        keyTimes="0;0.045;0.09;0.135;0.18;0.225;0.27;0.315;0.36;0.44;1" />
                    </path>
                  </g>
                </g>
              </g>
              {/* THE DIVE — a bird hovers over the north-west
                  Pacific, folds its wings, and drops: one tiny
                  splash-ring, gone */}
              <g transform="translate(300,300)" opacity="0">
                <animate attributeName="opacity" dur="83s" repeatCount="indefinite"
                  values="0;0;0.9;0.9;0;0" keyTimes="0;0.20;0.225;0.295;0.315;1" />
                <ellipse rx="15" ry="4" fill="none" stroke="#d8ecdf" strokeWidth="1.4" opacity="0">
                  <animate attributeName="opacity" dur="83s" repeatCount="indefinite"
                    values="0;0;0.7;0;0" keyTimes="0;0.272;0.282;0.305;1" />
                  <animateTransform attributeName="transform" type="scale"
                    values="0.25;0.25;1;1" keyTimes="0;0.272;0.305;1" calcMode="linear" />
                </ellipse>
                <g>
                  <animateMotion dur="83s" repeatCount="indefinite"
                    path="M 0,-20 L 0,4"
                    keyPoints="0;0;0.75;1;1" keyTimes="0;0.26;0.272;0.286;1" calcMode="linear" />
                  <g opacity="1">
                    <animate attributeName="opacity" dur="83s" repeatCount="indefinite"
                      values="1;1;0;0" keyTimes="0;0.258;0.266;1" />
                    <g>
                      <animateTransform attributeName="transform" type="translate"
                        values="0 0;0 -2.4;0 0" dur="1.1s" repeatCount="indefinite" />
                      <path d="M-9 0 Q-4.5 -3.4 0 0 Q4.5 -3.4 9 0" stroke="#f6efdb"
                        strokeWidth="2" fill="none" strokeLinecap="round">
                        <animate attributeName="d" dur="1.5s" repeatCount="indefinite"
                          values="M-9 -5.5 Q-4.5 -6.8 0 -0.9 Q4.5 -6.8 9 -5.5;M-9 4.5 Q-4.5 5.4 0 1.3 Q4.5 5.4 9 4.5;M-9 -5.5 Q-4.5 -6.8 0 -0.9 Q4.5 -6.8 9 -5.5;M-9 4.5 Q-4.5 5.4 0 1.3 Q4.5 5.4 9 4.5;M-9 -5.5 Q-4.5 -6.8 0 -0.9 Q4.5 -6.8 9 -5.5"
                          keyTimes="0;0.25;0.5;0.75;1" />
                      </path>
                    </g>
                  </g>
                  <path d="M-4.6 -3.4 L0 4.2 L4.6 -3.4 L0 -0.8 Z" fill="#f6efdb" opacity="0">
                    <animate attributeName="opacity" dur="83s" repeatCount="indefinite"
                      values="0;0;1;1;0;0" keyTimes="0;0.258;0.266;0.276;0.288;1" />
                  </path>
                </g>
              </g>
              {/* the whale — a whole right whale rolling at
                  the southern water: it rises a touch
                  tail-down, levels and blows at the crest,
                  then pitches head-down, glides forward,
                  and the fluke bends up at the tail stock
                  and slips under last, the ripple closing
                  over it (the first post) */}
              <g transform="translate(350,938)" opacity="0">
                <animate attributeName="opacity" dur="55s" repeatCount="indefinite"
                  values="0;0;0.92;0.92;0;0" keyTimes="0;0.28;0.33;0.445;0.475;1" />
                <ellipse rx="36" ry="5" fill="none" stroke="#cfe3d8" strokeWidth="1.5">
                  <animate attributeName="opacity" dur="55s" repeatCount="indefinite"
                    values="0;0;0.5;0;0" keyTimes="0;0.31;0.37;0.50;1" />
                  <animateTransform attributeName="transform" type="scale"
                    values="0.5;0.5;1.25;1.25" keyTimes="0;0.31;0.50;1" calcMode="linear" />
                </ellipse>
                <g>
                  <animateTransform attributeName="transform" type="translate"
                    values="0 12;0 12;0 0;0 0;0 12;0 12" keyTimes="0;0.28;0.33;0.40;0.445;1"
                    dur="55s" repeatCount="indefinite" calcMode="linear" />
                  <g>
                    <animateTransform attributeName="transform" type="translate"
                      values="0 0;0 0;-8 1;-8 1" keyTimes="0;0.36;0.445;1"
                      dur="55s" repeatCount="indefinite" calcMode="linear" />
                  <g>
                    <animateTransform attributeName="transform" type="rotate"
                      values="4;4;0;-3;-12;-12" keyTimes="0;0.28;0.33;0.40;0.445;1"
                      dur="55s" repeatCount="indefinite" calcMode="linear" />
                    <path d="M-40 0.5 Q-41 -6 -36.5 -9.5 Q-31 -12.5 -24 -12.8 Q-8 -14.5 6 -13.2 Q20 -11.8 27 -8.6 Q31.5 -6.8 33.5 -5.6 Q33 -3.4 31.5 -2.2 Q22 1.8 10 4.2 Q-4 6.6 -16 6.2 Q-28 5.6 -34 3.4 Q-39 2.2 -40 0.5 Z" fill="#13242d" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate"
                        values="0 33 -4;0 33 -4;-38 33 -4;-26 33 -4;-6 33 -4;-6 33 -4" keyTimes="0;0.395;0.43;0.445;0.465;1"
                        dur="55s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M32 -5.8 Q37 -11 43.5 -12.6 Q44.6 -12.8 44 -11.4 Q41.5 -6.4 38.6 -4.6 Q41 -2.8 42.8 1.2 Q43.3 2.4 42 2.2 Q37.5 1.4 33.2 -1.8 Q31.8 -3.2 32 -5.8 Z" fill="#13242d" />
                    </g>
                    <path d="M-21 4.4 Q-19.2 10.4 -12.6 13.3 Q-10.9 13.9 -10.7 12.1 Q-10.3 7.7 -12.9 4 Z" fill="#223c49" />
                    <path d="M-33.5 2.6 Q-12 6.4 8 4.4 Q17 3.6 22 1.4" fill="none" stroke="#e8f2ec" strokeWidth="1" strokeLinecap="round" opacity="0.32" />
                    <path d="M-39.6 -0.6 Q-30 -6.4 -19.5 -3.2 Q-13.5 -1.5 -9.8 0.3" fill="none" stroke="#e8f2ec" strokeWidth="1.1" strokeLinecap="round" opacity="0.5" />
                    <circle cx="-21" cy="-4.2" r="1.1" fill="#e8f2ec" opacity="0.9" />
                  </g>
                  </g>
                  <g transform="translate(-29,0)" stroke="#e8f2ec" strokeWidth="1.6" strokeLinecap="round" opacity="0">
                    <animate attributeName="opacity" dur="55s" repeatCount="indefinite"
                      values="0;0;0.85;0;0" keyTimes="0;0.332;0.358;0.395;1" />
                    <path d="M0 -11 L0 -19" />
                    <path d="M-3 -10 L-7 -17" />
                    <path d="M3 -10 L7 -17" />
                  </g>
                </g>
              </g>
              {/* the whale's second post — the north Pacific */}
              <g transform="translate(264,236)" opacity="0">
                <animate attributeName="opacity" dur="107s" repeatCount="indefinite"
                  values="0;0;0.92;0.92;0;0" keyTimes="0;0.15;0.185;0.262;0.285;1" />
                <ellipse rx="36" ry="5" fill="none" stroke="#cfe3d8" strokeWidth="1.5">
                  <animate attributeName="opacity" dur="107s" repeatCount="indefinite"
                    values="0;0;0.5;0;0" keyTimes="0;0.175;0.21;0.30;1" />
                  <animateTransform attributeName="transform" type="scale"
                    values="0.5;0.5;1.25;1.25" keyTimes="0;0.175;0.30;1" calcMode="linear" />
                </ellipse>
                <g>
                  <animateTransform attributeName="transform" type="translate"
                    values="0 12;0 12;0 0;0 0;0 12;0 12" keyTimes="0;0.15;0.185;0.235;0.262;1"
                    dur="107s" repeatCount="indefinite" calcMode="linear" />
                  <g>
                    <animateTransform attributeName="transform" type="translate"
                      values="0 0;0 0;-8 1;-8 1" keyTimes="0;0.205;0.262;1"
                      dur="107s" repeatCount="indefinite" calcMode="linear" />
                  <g>
                    <animateTransform attributeName="transform" type="rotate"
                      values="4;4;0;-3;-12;-12" keyTimes="0;0.15;0.185;0.235;0.262;1"
                      dur="107s" repeatCount="indefinite" calcMode="linear" />
                    <path d="M-40 0.5 Q-41 -6 -36.5 -9.5 Q-31 -12.5 -24 -12.8 Q-8 -14.5 6 -13.2 Q20 -11.8 27 -8.6 Q31.5 -6.8 33.5 -5.6 Q33 -3.4 31.5 -2.2 Q22 1.8 10 4.2 Q-4 6.6 -16 6.2 Q-28 5.6 -34 3.4 Q-39 2.2 -40 0.5 Z" fill="#13242d" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate"
                        values="0 33 -4;0 33 -4;-38 33 -4;-26 33 -4;-6 33 -4;-6 33 -4" keyTimes="0;0.23;0.25;0.262;0.278;1"
                        dur="107s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M32 -5.8 Q37 -11 43.5 -12.6 Q44.6 -12.8 44 -11.4 Q41.5 -6.4 38.6 -4.6 Q41 -2.8 42.8 1.2 Q43.3 2.4 42 2.2 Q37.5 1.4 33.2 -1.8 Q31.8 -3.2 32 -5.8 Z" fill="#13242d" />
                    </g>
                    <path d="M-21 4.4 Q-19.2 10.4 -12.6 13.3 Q-10.9 13.9 -10.7 12.1 Q-10.3 7.7 -12.9 4 Z" fill="#223c49" />
                    <path d="M-33.5 2.6 Q-12 6.4 8 4.4 Q17 3.6 22 1.4" fill="none" stroke="#e8f2ec" strokeWidth="1" strokeLinecap="round" opacity="0.32" />
                    <path d="M-39.6 -0.6 Q-30 -6.4 -19.5 -3.2 Q-13.5 -1.5 -9.8 0.3" fill="none" stroke="#e8f2ec" strokeWidth="1.1" strokeLinecap="round" opacity="0.5" />
                    <circle cx="-21" cy="-4.2" r="1.1" fill="#e8f2ec" opacity="0.9" />
                  </g>
                  </g>
                  <g transform="translate(-29,0)" stroke="#e8f2ec" strokeWidth="1.6" strokeLinecap="round" opacity="0">
                    <animate attributeName="opacity" dur="107s" repeatCount="indefinite"
                      values="0;0;0.85;0;0" keyTimes="0;0.187;0.203;0.235;1" />
                    <path d="M0 -11 L0 -19" />
                    <path d="M-3 -10 L-7 -17" />
                    <path d="M3 -10 L7 -17" />
                  </g>
                </g>
              </g>
              {/* the whale's third post — the Indian Ocean */}
              <g transform="translate(838,644)" opacity="0">
                <animate attributeName="opacity" dur="139s" repeatCount="indefinite"
                  values="0;0;0.92;0.92;0;0" keyTimes="0;0.55;0.578;0.638;0.662;1" />
                <ellipse rx="36" ry="5" fill="none" stroke="#cfe3d8" strokeWidth="1.5">
                  <animate attributeName="opacity" dur="139s" repeatCount="indefinite"
                    values="0;0;0.5;0;0" keyTimes="0;0.568;0.59;0.675;1" />
                  <animateTransform attributeName="transform" type="scale"
                    values="0.5;0.5;1.25;1.25" keyTimes="0;0.568;0.675;1" calcMode="linear" />
                </ellipse>
                <g>
                  <animateTransform attributeName="transform" type="translate"
                    values="0 12;0 12;0 0;0 0;0 12;0 12" keyTimes="0;0.55;0.578;0.618;0.638;1"
                    dur="139s" repeatCount="indefinite" calcMode="linear" />
                  <g>
                    <animateTransform attributeName="transform" type="translate"
                      values="0 0;0 0;-8 1;-8 1" keyTimes="0;0.595;0.638;1"
                      dur="139s" repeatCount="indefinite" calcMode="linear" />
                  <g>
                    <animateTransform attributeName="transform" type="rotate"
                      values="4;4;0;-3;-12;-12" keyTimes="0;0.55;0.578;0.618;0.638;1"
                      dur="139s" repeatCount="indefinite" calcMode="linear" />
                    <path d="M-40 0.5 Q-41 -6 -36.5 -9.5 Q-31 -12.5 -24 -12.8 Q-8 -14.5 6 -13.2 Q20 -11.8 27 -8.6 Q31.5 -6.8 33.5 -5.6 Q33 -3.4 31.5 -2.2 Q22 1.8 10 4.2 Q-4 6.6 -16 6.2 Q-28 5.6 -34 3.4 Q-39 2.2 -40 0.5 Z" fill="#13242d" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate"
                        values="0 33 -4;0 33 -4;-38 33 -4;-26 33 -4;-6 33 -4;-6 33 -4" keyTimes="0;0.612;0.628;0.638;0.652;1"
                        dur="139s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M32 -5.8 Q37 -11 43.5 -12.6 Q44.6 -12.8 44 -11.4 Q41.5 -6.4 38.6 -4.6 Q41 -2.8 42.8 1.2 Q43.3 2.4 42 2.2 Q37.5 1.4 33.2 -1.8 Q31.8 -3.2 32 -5.8 Z" fill="#13242d" />
                    </g>
                    <path d="M-21 4.4 Q-19.2 10.4 -12.6 13.3 Q-10.9 13.9 -10.7 12.1 Q-10.3 7.7 -12.9 4 Z" fill="#223c49" />
                    <path d="M-33.5 2.6 Q-12 6.4 8 4.4 Q17 3.6 22 1.4" fill="none" stroke="#e8f2ec" strokeWidth="1" strokeLinecap="round" opacity="0.32" />
                    <path d="M-39.6 -0.6 Q-30 -6.4 -19.5 -3.2 Q-13.5 -1.5 -9.8 0.3" fill="none" stroke="#e8f2ec" strokeWidth="1.1" strokeLinecap="round" opacity="0.5" />
                    <circle cx="-21" cy="-4.2" r="1.1" fill="#e8f2ec" opacity="0.9" />
                  </g>
                  </g>
                  <g transform="translate(-29,0)" stroke="#e8f2ec" strokeWidth="1.6" strokeLinecap="round" opacity="0">
                    <animate attributeName="opacity" dur="139s" repeatCount="indefinite"
                      values="0;0;0.85;0;0" keyTimes="0;0.580;0.591;0.618;1" />
                    <path d="M0 -11 L0 -19" />
                    <path d="M-3 -10 L-7 -17" />
                    <path d="M3 -10 L7 -17" />
                  </g>
                </g>
              </g>
              {/* THE SEA TURTLE — rises slowly in the west
                  Pacific, takes one breath, sinks. (Dec 4,
                  2026: it ROWS now — two front flippers at
                  the shell's front corners, in the shell's
                  own ink, paddling in slow alternation: a
                  stroke, a recovery, a glide, the far
                  flipper half a cycle behind the near one,
                  while the head rides steady.) */}
              <g transform="translate(150,380)" opacity="0">
                <animate attributeName="opacity" dur="157s" repeatCount="indefinite"
                  values="0;0;0.95;0.95;0;0" keyTimes="0;0.30;0.345;0.455;0.485;1" />
                <ellipse rx="24" ry="5" fill="none" stroke="#cfe3d8" strokeWidth="1.3" opacity="0">
                  <animate attributeName="opacity" dur="157s" repeatCount="indefinite"
                    values="0;0;0.35;0.35;0;0" keyTimes="0;0.315;0.35;0.43;0.50;1" />
                  <animateTransform attributeName="transform" type="scale"
                    values="0.7;0.7;1.2;1.2" keyTimes="0;0.315;0.50;1" calcMode="linear" />
                </ellipse>
                <g>
                  <animateTransform attributeName="transform" type="translate"
                    values="0 11;0 11;0 0;0 0;0 11;0 11" keyTimes="0;0.30;0.345;0.415;0.455;1"
                    dur="157s" repeatCount="indefinite" calcMode="linear" />
                  <path d="M-17 3 Q0 -11 17 3 Q0 6.5 -17 3 Z" fill="#14313c" />
                  <g transform="translate(12,-0.5) rotate(-30)">
                    <g>
                      <animateTransform attributeName="transform" type="rotate"
                        values="10;-30;2;10;10" keyTimes="0;0.26;0.52;0.72;1"
                        dur="4.8s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M0 0 Q7.5 -3.5 14 -1.5 Q7.5 1.5 1 3 Z" fill="#14313c" />
                    </g>
                  </g>
                  <g transform="translate(12,4.3) rotate(30) scale(0.82)">
                    <g>
                      <animateTransform attributeName="transform" type="rotate" begin="-2.4s"
                        values="-10;30;-2;-10;-10" keyTimes="0;0.26;0.52;0.72;1"
                        dur="4.8s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M0 0 Q7.5 -3.5 14 -1.5 Q7.5 1.5 1 3 Z" fill="#14313c" />
                    </g>
                  </g>
                  <circle cx="20.5" cy="0.5" r="3.4" fill="#14313c" />
                  <ellipse cx="24" cy="0" rx="6" ry="2" fill="none" stroke="#d8ecdf" strokeWidth="1.1" opacity="0">
                    <animate attributeName="opacity" dur="157s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.36;0.385;0.41;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.6;0.6;1.35;1.35" keyTimes="0;0.36;0.41;1" calcMode="linear" />
                  </ellipse>
                </g>
              </g>
              {/* the fish — a small school in the open
                  northern sea. (Dec 4, 2026: it UNDULATES
                  now — every fish bobs on the same slow
                  wave, the front fish first and the wave
                  running back through the school, while
                  the whole school breathes inside a slow
                  scale, bunching and thinning as it
                  travels. Never a rigid block again.) */}
              <g transform="translate(600,172)" opacity="0">
                <animate attributeName="opacity" dur="48s" repeatCount="indefinite"
                  values="0;0;0.5;0.5;0;0" keyTimes="0;0.55;0.60;0.67;0.72;1" />
                <g fill="#eef4ee">
                  <animateTransform attributeName="transform" type="translate"
                    values="0 0;0 0;16 5;27 17;27 17;0 0" keyTimes="0;0.55;0.67;0.72;0.73;1"
                    dur="48s" repeatCount="indefinite" calcMode="linear" />
                  <g>
                    <animateTransform attributeName="transform" type="scale"
                      values="1 1;1.07 0.93;1 1;0.93 1.07;1 1" keyTimes="0;0.25;0.5;0.75;1"
                      dur="5.2s" repeatCount="indefinite" calcMode="linear" />
                    <g>
                      <animateTransform attributeName="transform" type="translate" begin="-1.3s"
                        values="0 -1.1;0 1.1;0 -1.1" keyTimes="0;0.5;1"
                        dur="2.6s" repeatCount="indefinite" calcMode="linear" />
                      <ellipse cx="0" cy="0" rx="2.6" ry="1.1" />
                    </g>
                    <g>
                      <animateTransform attributeName="transform" type="translate" begin="-0.7s"
                        values="0 -1.1;0 1.1;0 -1.1" keyTimes="0;0.5;1"
                        dur="2.6s" repeatCount="indefinite" calcMode="linear" />
                      <ellipse cx="11" cy="-5" rx="2.6" ry="1.1" />
                    </g>
                    <g>
                      <animateTransform attributeName="transform" type="translate" begin="-0.65s"
                        values="0 -1.1;0 1.1;0 -1.1" keyTimes="0;0.5;1"
                        dur="2.6s" repeatCount="indefinite" calcMode="linear" />
                      <ellipse cx="12" cy="5" rx="2.6" ry="1.1" />
                    </g>
                    <g>
                      <animateTransform attributeName="transform" type="translate" begin="-0.11s"
                        values="0 -1.1;0 1.1;0 -1.1" keyTimes="0;0.5;1"
                        dur="2.6s" repeatCount="indefinite" calcMode="linear" />
                      <ellipse cx="22" cy="-1" rx="2.6" ry="1.1" />
                    </g>
                    <g>
                      <animateTransform attributeName="transform" type="translate" begin="-1.89s"
                        values="0 -1.1;0 1.1;0 -1.1" keyTimes="0;0.5;1"
                        dur="2.6s" repeatCount="indefinite" calcMode="linear" />
                      <ellipse cx="-11" cy="-4" rx="2.6" ry="1.1" />
                    </g>
                    <g>
                      <animateTransform attributeName="transform" type="translate" begin="-1.95s"
                        values="0 -1.1;0 1.1;0 -1.1" keyTimes="0;0.5;1"
                        dur="2.6s" repeatCount="indefinite" calcMode="linear" />
                      <ellipse cx="-12" cy="5" rx="2.6" ry="1.1" />
                    </g>
                    <g>
                      <animateTransform attributeName="transform" type="translate" begin="-1.03s"
                        values="0 -1.1;0 1.1;0 -1.1" keyTimes="0;0.5;1"
                        dur="2.6s" repeatCount="indefinite" calcMode="linear" />
                      <ellipse cx="5" cy="-11" rx="2.6" ry="1.1" />
                    </g>
                    <g>
                      <animateTransform attributeName="transform" type="translate" begin="-0.97s"
                        values="0 -1.1;0 1.1;0 -1.1" keyTimes="0;0.5;1"
                        dur="2.6s" repeatCount="indefinite" calcMode="linear" />
                      <ellipse cx="6" cy="11" rx="2.6" ry="1.1" />
                    </g>
                    <g>
                      <animateTransform attributeName="transform" type="translate"
                        values="0 -1.1;0 1.1;0 -1.1" keyTimes="0;0.5;1"
                        dur="2.6s" repeatCount="indefinite" calcMode="linear" />
                      <ellipse cx="24" cy="8" rx="2.6" ry="1.1" />
                    </g>
                    <g>
                      <animateTransform attributeName="transform" type="translate" begin="-2.54s"
                        values="0 -1.1;0 1.1;0 -1.1" keyTimes="0;0.5;1"
                        dur="2.6s" repeatCount="indefinite" calcMode="linear" />
                      <ellipse cx="-23" cy="1" rx="2.6" ry="1.1" />
                    </g>
                  </g>
                </g>
              </g>
              {/* ONE FISH LEAPING — a small silver arc and a
                  ripple, first post: the northern sea */}
              <g opacity="0">
                <animate attributeName="opacity" dur="97s" repeatCount="indefinite"
                  values="0;0;0.9;0.9;0;0" keyTimes="0;0.398;0.402;0.414;0.419;1" />
                <g transform="translate(582,214)">
                  <ellipse rx="11" ry="3" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="97s" repeatCount="indefinite"
                      values="0;0;0.6;0;0" keyTimes="0;0.408;0.418;0.435;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.4;0.4;1.2;1.2" keyTimes="0;0.408;0.435;1" calcMode="linear" />
                  </ellipse>
                </g>
                <g>
                  <animateMotion dur="97s" repeatCount="indefinite" rotate="auto"
                    path="M 538,214 Q 560,192 582,214"
                    keyPoints="0;0;1;1" keyTimes="0;0.40;0.414;1" calcMode="linear" />
                  <path d="M-8 0 Q0 -4.5 8 0 Q0 -1.6 -8 0 Z" fill="#eef4ee">
                    <animate attributeName="d" dur="97s" repeatCount="indefinite"
                      values="M-8 0 Q0 -4.5 8 0 Q0 -1.6 -8 0 Z;M-8 0 Q0 -4.5 8 0 Q0 -1.6 -8 0 Z;M-8 0 Q0 -6.8 8 0 Q0 -0.4 -8 0 Z;M-8 0 Q0 -2.8 8 0 Q0 -3.4 -8 0 Z;M-8 0 Q0 -6.8 8 0 Q0 -0.4 -8 0 Z;M-8 0 Q0 -4.5 8 0 Q0 -1.6 -8 0 Z;M-8 0 Q0 -4.5 8 0 Q0 -1.6 -8 0 Z"
                      keyTimes="0;0.40;0.4035;0.407;0.4105;0.414;1" />
                  </path>
                </g>
              </g>
              {/* ONE FISH LEAPING — second post: the southern
                  band */}
              <g opacity="0">
                <animate attributeName="opacity" dur="137s" repeatCount="indefinite"
                  values="0;0;0.9;0.9;0;0" keyTimes="0;0.618;0.622;0.630;0.635;1" />
                <g transform="translate(502,868)">
                  <ellipse rx="11" ry="3" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="137s" repeatCount="indefinite"
                      values="0;0;0.6;0;0" keyTimes="0;0.626;0.634;0.65;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.4;0.4;1.2;1.2" keyTimes="0;0.626;0.65;1" calcMode="linear" />
                  </ellipse>
                </g>
                <g>
                  <animateMotion dur="137s" repeatCount="indefinite" rotate="auto"
                    path="M 458,868 Q 480,846 502,868"
                    keyPoints="0;0;1;1" keyTimes="0;0.62;0.63;1" calcMode="linear" />
                  <path d="M-8 0 Q0 -4.5 8 0 Q0 -1.6 -8 0 Z" fill="#eef4ee">
                    <animate attributeName="d" dur="137s" repeatCount="indefinite"
                      values="M-8 0 Q0 -4.5 8 0 Q0 -1.6 -8 0 Z;M-8 0 Q0 -4.5 8 0 Q0 -1.6 -8 0 Z;M-8 0 Q0 -6.8 8 0 Q0 -0.4 -8 0 Z;M-8 0 Q0 -2.8 8 0 Q0 -3.4 -8 0 Z;M-8 0 Q0 -6.8 8 0 Q0 -0.4 -8 0 Z;M-8 0 Q0 -4.5 8 0 Q0 -1.6 -8 0 Z;M-8 0 Q0 -4.5 8 0 Q0 -1.6 -8 0 Z"
                      keyTimes="0;0.62;0.6225;0.625;0.6275;0.63;1" />
                  </path>
                </g>
              </g>
              {/* the dolphins — three arcs in sequence in the
                  mid-Atlantic. (Dec 4, 2026, later: the sparkle
                  trail is GONE at Jason's word — he looked at
                  it close, wasn't sure about the "tail," and
                  ruled "maybe it can be water splash instead?"
                  Each arc now wears a small splash — a droplet
                  crown and a ring — where it breaks out and
                  where it goes back under, and nothing trails
                  behind the animal.) (Dec 4, 2026, last:
                  the fluke group the art upgrade drew at
                  the tail stock BEATS now — a gentle
                  up-and-down at swimming pace through the
                  whole arc, each dolphin a breath out of
                  time with the others.) */}
              <g opacity="0">
                <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                  values="0;0;0.85;0.85;0;0" keyTimes="0;0.56;0.585;0.68;0.698;1" />
                <g>
                  <animateMotion dur="70s" repeatCount="indefinite" rotate="auto"
                    path="M 292,678 Q 335,628 378,685"
                    keyPoints="0;0;1;1" keyTimes="0;0.56;0.68;1" calcMode="linear" />
                  <g transform="scale(0.85)">
                    <path d="M15 0.2 Q13.5 -2.6 10.5 -3.6 Q6 -4.9 2.5 -4.9 Q1.2 -8.8 -1.8 -9.6 Q-2.6 -9.7 -2.4 -8.2 Q-2 -5.6 -3.5 -4.7 Q-8 -3.9 -12 -2.4 Q-13.8 -1.7 -14.6 -1.1 Q-13.9 0.2 -13.6 0.8 Q-8 3.1 -2 3.6 Q4 3.8 8.5 2.9 Q12.5 2.2 14.2 1.3 Q15 0.9 15 0.2 Z" fill="#e6efe9" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate"
                        values="11 -13.9 -1;-11 -13.9 -1;11 -13.9 -1" keyTimes="0;0.5;1"
                        dur="0.9s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M-13.9 -1.3 Q-16.6 -4.6 -19.9 -5.6 Q-20.5 -5.7 -20.1 -4.5 Q-18.7 -1.7 -17 -0.8 Q-18.4 0.7 -19.4 3 Q-19.8 4 -18.7 3.8 Q-16 3.1 -13.7 0.9 Q-13.3 -0.2 -13.9 -1.3 Z" fill="#e6efe9" />
                    </g>
                    <path d="M7.6 2.8 Q5.4 6.2 3.6 7.5 Q3 8 3.4 6.5 Q4.6 4.1 5.6 3 Z" fill="#c3d8cc" />
                    <path d="M8.6 2.4 Q2 3.3 -6 2.8 Q-10.5 2.4 -13.2 1" fill="none" stroke="#274b57" strokeWidth="0.5" strokeLinecap="round" opacity="0.3" />
                    <path d="M14.7 0.9 Q11.2 2 8 1.8" fill="none" stroke="#274b57" strokeWidth="0.55" strokeLinecap="round" opacity="0.7" />
                    <circle cx="11" cy="-0.9" r="0.85" fill="#274b57" />
                  </g>
                </g>
              </g>
              {/* dolphin one's splashes — where it breaks out
                  at (292,678) as its arc begins, and where it
                  goes back under at (378,685) as the arc ends */}
              <g>
                <g transform="translate(292,678)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.557;0.564;0.590;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.558;0.590;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.557;0.562;0.576;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
                <g transform="translate(378,685)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.677;0.684;0.710;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.678;0.710;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.677;0.682;0.696;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
              </g>
              <g opacity="0">
                <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                  values="0;0;0.8;0.8;0;0" keyTimes="0;0.572;0.597;0.692;0.71;1" />
                <g>
                  <animateMotion dur="70s" repeatCount="indefinite" rotate="auto"
                    path="M 296,690 Q 339,640 382,697"
                    keyPoints="0;0;1;1" keyTimes="0;0.572;0.692;1" calcMode="linear" />
                  <g transform="scale(0.78)">
                    <path d="M15 0.2 Q13.5 -2.6 10.5 -3.6 Q6 -4.9 2.5 -4.9 Q1.2 -8.8 -1.8 -9.6 Q-2.6 -9.7 -2.4 -8.2 Q-2 -5.6 -3.5 -4.7 Q-8 -3.9 -12 -2.4 Q-13.8 -1.7 -14.6 -1.1 Q-13.9 0.2 -13.6 0.8 Q-8 3.1 -2 3.6 Q4 3.8 8.5 2.9 Q12.5 2.2 14.2 1.3 Q15 0.9 15 0.2 Z" fill="#e6efe9" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate" begin="-0.35s"
                        values="11 -13.9 -1;-11 -13.9 -1;11 -13.9 -1" keyTimes="0;0.5;1"
                        dur="0.9s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M-13.9 -1.3 Q-16.6 -4.6 -19.9 -5.6 Q-20.5 -5.7 -20.1 -4.5 Q-18.7 -1.7 -17 -0.8 Q-18.4 0.7 -19.4 3 Q-19.8 4 -18.7 3.8 Q-16 3.1 -13.7 0.9 Q-13.3 -0.2 -13.9 -1.3 Z" fill="#e6efe9" />
                    </g>
                    <path d="M7.6 2.8 Q5.4 6.2 3.6 7.5 Q3 8 3.4 6.5 Q4.6 4.1 5.6 3 Z" fill="#c3d8cc" />
                    <path d="M8.6 2.4 Q2 3.3 -6 2.8 Q-10.5 2.4 -13.2 1" fill="none" stroke="#274b57" strokeWidth="0.5" strokeLinecap="round" opacity="0.3" />
                    <path d="M14.7 0.9 Q11.2 2 8 1.8" fill="none" stroke="#274b57" strokeWidth="0.55" strokeLinecap="round" opacity="0.7" />
                    <circle cx="11" cy="-0.9" r="0.85" fill="#274b57" />
                  </g>
                </g>
              </g>
              {/* dolphin two's splashes — out at (296,690),
                  under at (382,697) */}
              <g>
                <g transform="translate(296,690)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.569;0.576;0.602;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.570;0.602;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.569;0.574;0.588;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
                <g transform="translate(382,697)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.689;0.696;0.722;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.690;0.722;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.689;0.694;0.708;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
              </g>
              <g opacity="0">
                <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                  values="0;0;0.75;0.75;0;0" keyTimes="0;0.584;0.609;0.704;0.722;1" />
                <g>
                  <animateMotion dur="70s" repeatCount="indefinite" rotate="auto"
                    path="M 288,666 Q 331,616 374,673"
                    keyPoints="0;0;1;1" keyTimes="0;0.584;0.704;1" calcMode="linear" />
                  <g transform="scale(0.72)">
                    <path d="M15 0.2 Q13.5 -2.6 10.5 -3.6 Q6 -4.9 2.5 -4.9 Q1.2 -8.8 -1.8 -9.6 Q-2.6 -9.7 -2.4 -8.2 Q-2 -5.6 -3.5 -4.7 Q-8 -3.9 -12 -2.4 Q-13.8 -1.7 -14.6 -1.1 Q-13.9 0.2 -13.6 0.8 Q-8 3.1 -2 3.6 Q4 3.8 8.5 2.9 Q12.5 2.2 14.2 1.3 Q15 0.9 15 0.2 Z" fill="#e6efe9" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate" begin="-0.6s"
                        values="11 -13.9 -1;-11 -13.9 -1;11 -13.9 -1" keyTimes="0;0.5;1"
                        dur="0.9s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M-13.9 -1.3 Q-16.6 -4.6 -19.9 -5.6 Q-20.5 -5.7 -20.1 -4.5 Q-18.7 -1.7 -17 -0.8 Q-18.4 0.7 -19.4 3 Q-19.8 4 -18.7 3.8 Q-16 3.1 -13.7 0.9 Q-13.3 -0.2 -13.9 -1.3 Z" fill="#e6efe9" />
                    </g>
                    <path d="M7.6 2.8 Q5.4 6.2 3.6 7.5 Q3 8 3.4 6.5 Q4.6 4.1 5.6 3 Z" fill="#c3d8cc" />
                    <path d="M8.6 2.4 Q2 3.3 -6 2.8 Q-10.5 2.4 -13.2 1" fill="none" stroke="#274b57" strokeWidth="0.5" strokeLinecap="round" opacity="0.3" />
                    <path d="M14.7 0.9 Q11.2 2 8 1.8" fill="none" stroke="#274b57" strokeWidth="0.55" strokeLinecap="round" opacity="0.7" />
                    <circle cx="11" cy="-0.9" r="0.85" fill="#274b57" />
                  </g>
                </g>
              </g>
              {/* dolphin three's splashes — out at (288,666),
                  under at (374,673) */}
              <g>
                <g transform="translate(288,666)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.581;0.588;0.614;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.582;0.614;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.581;0.586;0.600;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
                <g transform="translate(374,673)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.701;0.708;0.734;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.702;0.734;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="70s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.701;0.706;0.720;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
              </g>
              {/* the dolphins' second water — the Indian Ocean,
                  arcs and splashes as above */}
              <g opacity="0">
                <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                  values="0;0;0.85;0.85;0;0" keyTimes="0;0.30;0.318;0.375;0.39;1" />
                <g>
                  <animateMotion dur="121s" repeatCount="indefinite" rotate="auto"
                    path="M 788,654 Q 836,604 884,661"
                    keyPoints="0;0;1;1" keyTimes="0;0.30;0.375;1" calcMode="linear" />
                  <g transform="scale(0.85)">
                    <path d="M15 0.2 Q13.5 -2.6 10.5 -3.6 Q6 -4.9 2.5 -4.9 Q1.2 -8.8 -1.8 -9.6 Q-2.6 -9.7 -2.4 -8.2 Q-2 -5.6 -3.5 -4.7 Q-8 -3.9 -12 -2.4 Q-13.8 -1.7 -14.6 -1.1 Q-13.9 0.2 -13.6 0.8 Q-8 3.1 -2 3.6 Q4 3.8 8.5 2.9 Q12.5 2.2 14.2 1.3 Q15 0.9 15 0.2 Z" fill="#e6efe9" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate"
                        values="11 -13.9 -1;-11 -13.9 -1;11 -13.9 -1" keyTimes="0;0.5;1"
                        dur="0.9s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M-13.9 -1.3 Q-16.6 -4.6 -19.9 -5.6 Q-20.5 -5.7 -20.1 -4.5 Q-18.7 -1.7 -17 -0.8 Q-18.4 0.7 -19.4 3 Q-19.8 4 -18.7 3.8 Q-16 3.1 -13.7 0.9 Q-13.3 -0.2 -13.9 -1.3 Z" fill="#e6efe9" />
                    </g>
                    <path d="M7.6 2.8 Q5.4 6.2 3.6 7.5 Q3 8 3.4 6.5 Q4.6 4.1 5.6 3 Z" fill="#c3d8cc" />
                    <path d="M8.6 2.4 Q2 3.3 -6 2.8 Q-10.5 2.4 -13.2 1" fill="none" stroke="#274b57" strokeWidth="0.5" strokeLinecap="round" opacity="0.3" />
                    <path d="M14.7 0.9 Q11.2 2 8 1.8" fill="none" stroke="#274b57" strokeWidth="0.55" strokeLinecap="round" opacity="0.7" />
                    <circle cx="11" cy="-0.9" r="0.85" fill="#274b57" />
                  </g>
                </g>
              </g>
              {/* dolphin one's splashes — out at (788,654),
                  under at (884,661) */}
              <g>
                <g transform="translate(788,654)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.297;0.303;0.318;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.298;0.318;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.297;0.301;0.309;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
                <g transform="translate(884,661)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.372;0.378;0.393;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.373;0.393;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.372;0.376;0.384;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
              </g>
              <g opacity="0">
                <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                  values="0;0;0.8;0.8;0;0" keyTimes="0;0.311;0.329;0.386;0.401;1" />
                <g>
                  <animateMotion dur="121s" repeatCount="indefinite" rotate="auto"
                    path="M 792,666 Q 840,616 888,673"
                    keyPoints="0;0;1;1" keyTimes="0;0.311;0.386;1" calcMode="linear" />
                  <g transform="scale(0.78)">
                    <path d="M15 0.2 Q13.5 -2.6 10.5 -3.6 Q6 -4.9 2.5 -4.9 Q1.2 -8.8 -1.8 -9.6 Q-2.6 -9.7 -2.4 -8.2 Q-2 -5.6 -3.5 -4.7 Q-8 -3.9 -12 -2.4 Q-13.8 -1.7 -14.6 -1.1 Q-13.9 0.2 -13.6 0.8 Q-8 3.1 -2 3.6 Q4 3.8 8.5 2.9 Q12.5 2.2 14.2 1.3 Q15 0.9 15 0.2 Z" fill="#e6efe9" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate" begin="-0.35s"
                        values="11 -13.9 -1;-11 -13.9 -1;11 -13.9 -1" keyTimes="0;0.5;1"
                        dur="0.9s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M-13.9 -1.3 Q-16.6 -4.6 -19.9 -5.6 Q-20.5 -5.7 -20.1 -4.5 Q-18.7 -1.7 -17 -0.8 Q-18.4 0.7 -19.4 3 Q-19.8 4 -18.7 3.8 Q-16 3.1 -13.7 0.9 Q-13.3 -0.2 -13.9 -1.3 Z" fill="#e6efe9" />
                    </g>
                    <path d="M7.6 2.8 Q5.4 6.2 3.6 7.5 Q3 8 3.4 6.5 Q4.6 4.1 5.6 3 Z" fill="#c3d8cc" />
                    <path d="M8.6 2.4 Q2 3.3 -6 2.8 Q-10.5 2.4 -13.2 1" fill="none" stroke="#274b57" strokeWidth="0.5" strokeLinecap="round" opacity="0.3" />
                    <path d="M14.7 0.9 Q11.2 2 8 1.8" fill="none" stroke="#274b57" strokeWidth="0.55" strokeLinecap="round" opacity="0.7" />
                    <circle cx="11" cy="-0.9" r="0.85" fill="#274b57" />
                  </g>
                </g>
              </g>
              {/* dolphin two's splashes — out at (792,666),
                  under at (888,673) */}
              <g>
                <g transform="translate(792,666)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.308;0.314;0.329;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.309;0.329;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.308;0.312;0.320;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
                <g transform="translate(888,673)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.383;0.389;0.404;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.384;0.404;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.383;0.387;0.395;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
              </g>
              <g opacity="0">
                <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                  values="0;0;0.75;0.75;0;0" keyTimes="0;0.322;0.340;0.397;0.412;1" />
                <g>
                  <animateMotion dur="121s" repeatCount="indefinite" rotate="auto"
                    path="M 784,642 Q 832,592 880,649"
                    keyPoints="0;0;1;1" keyTimes="0;0.322;0.397;1" calcMode="linear" />
                  <g transform="scale(0.72)">
                    <path d="M15 0.2 Q13.5 -2.6 10.5 -3.6 Q6 -4.9 2.5 -4.9 Q1.2 -8.8 -1.8 -9.6 Q-2.6 -9.7 -2.4 -8.2 Q-2 -5.6 -3.5 -4.7 Q-8 -3.9 -12 -2.4 Q-13.8 -1.7 -14.6 -1.1 Q-13.9 0.2 -13.6 0.8 Q-8 3.1 -2 3.6 Q4 3.8 8.5 2.9 Q12.5 2.2 14.2 1.3 Q15 0.9 15 0.2 Z" fill="#e6efe9" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate" begin="-0.6s"
                        values="11 -13.9 -1;-11 -13.9 -1;11 -13.9 -1" keyTimes="0;0.5;1"
                        dur="0.9s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M-13.9 -1.3 Q-16.6 -4.6 -19.9 -5.6 Q-20.5 -5.7 -20.1 -4.5 Q-18.7 -1.7 -17 -0.8 Q-18.4 0.7 -19.4 3 Q-19.8 4 -18.7 3.8 Q-16 3.1 -13.7 0.9 Q-13.3 -0.2 -13.9 -1.3 Z" fill="#e6efe9" />
                    </g>
                    <path d="M7.6 2.8 Q5.4 6.2 3.6 7.5 Q3 8 3.4 6.5 Q4.6 4.1 5.6 3 Z" fill="#c3d8cc" />
                    <path d="M8.6 2.4 Q2 3.3 -6 2.8 Q-10.5 2.4 -13.2 1" fill="none" stroke="#274b57" strokeWidth="0.5" strokeLinecap="round" opacity="0.3" />
                    <path d="M14.7 0.9 Q11.2 2 8 1.8" fill="none" stroke="#274b57" strokeWidth="0.55" strokeLinecap="round" opacity="0.7" />
                    <circle cx="11" cy="-0.9" r="0.85" fill="#274b57" />
                  </g>
                </g>
              </g>
              {/* dolphin three's splashes — out at (784,642),
                  under at (880,649) */}
              <g>
                <g transform="translate(784,642)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.319;0.325;0.340;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.320;0.340;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.319;0.323;0.331;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
                <g transform="translate(880,649)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.394;0.400;0.415;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.395;0.415;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="121s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.394;0.398;0.406;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
              </g>
              {/* the dolphins' third water — the south
                  Pacific, arcs and splashes as above */}
              <g opacity="0">
                <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                  values="0;0;0.85;0.85;0;0" keyTimes="0;0.60;0.622;0.685;0.702;1" />
                <g>
                  <animateMotion dur="109s" repeatCount="indefinite" rotate="auto"
                    path="M 318,662 Q 366,614 414,669"
                    keyPoints="0;0;1;1" keyTimes="0;0.60;0.685;1" calcMode="linear" />
                  <g transform="scale(0.85)">
                    <path d="M15 0.2 Q13.5 -2.6 10.5 -3.6 Q6 -4.9 2.5 -4.9 Q1.2 -8.8 -1.8 -9.6 Q-2.6 -9.7 -2.4 -8.2 Q-2 -5.6 -3.5 -4.7 Q-8 -3.9 -12 -2.4 Q-13.8 -1.7 -14.6 -1.1 Q-13.9 0.2 -13.6 0.8 Q-8 3.1 -2 3.6 Q4 3.8 8.5 2.9 Q12.5 2.2 14.2 1.3 Q15 0.9 15 0.2 Z" fill="#e6efe9" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate"
                        values="11 -13.9 -1;-11 -13.9 -1;11 -13.9 -1" keyTimes="0;0.5;1"
                        dur="0.9s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M-13.9 -1.3 Q-16.6 -4.6 -19.9 -5.6 Q-20.5 -5.7 -20.1 -4.5 Q-18.7 -1.7 -17 -0.8 Q-18.4 0.7 -19.4 3 Q-19.8 4 -18.7 3.8 Q-16 3.1 -13.7 0.9 Q-13.3 -0.2 -13.9 -1.3 Z" fill="#e6efe9" />
                    </g>
                    <path d="M7.6 2.8 Q5.4 6.2 3.6 7.5 Q3 8 3.4 6.5 Q4.6 4.1 5.6 3 Z" fill="#c3d8cc" />
                    <path d="M8.6 2.4 Q2 3.3 -6 2.8 Q-10.5 2.4 -13.2 1" fill="none" stroke="#274b57" strokeWidth="0.5" strokeLinecap="round" opacity="0.3" />
                    <path d="M14.7 0.9 Q11.2 2 8 1.8" fill="none" stroke="#274b57" strokeWidth="0.55" strokeLinecap="round" opacity="0.7" />
                    <circle cx="11" cy="-0.9" r="0.85" fill="#274b57" />
                  </g>
                </g>
              </g>
              {/* dolphin one's splashes — out at (318,662),
                  under at (414,669) */}
              <g>
                <g transform="translate(318,662)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.597;0.603;0.620;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.598;0.620;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.597;0.601;0.610;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
                <g transform="translate(414,669)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.682;0.688;0.705;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.683;0.705;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.682;0.686;0.695;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
              </g>
              <g opacity="0">
                <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                  values="0;0;0.8;0.8;0;0" keyTimes="0;0.612;0.634;0.697;0.714;1" />
                <g>
                  <animateMotion dur="109s" repeatCount="indefinite" rotate="auto"
                    path="M 322,674 Q 370,626 418,681"
                    keyPoints="0;0;1;1" keyTimes="0;0.612;0.697;1" calcMode="linear" />
                  <g transform="scale(0.78)">
                    <path d="M15 0.2 Q13.5 -2.6 10.5 -3.6 Q6 -4.9 2.5 -4.9 Q1.2 -8.8 -1.8 -9.6 Q-2.6 -9.7 -2.4 -8.2 Q-2 -5.6 -3.5 -4.7 Q-8 -3.9 -12 -2.4 Q-13.8 -1.7 -14.6 -1.1 Q-13.9 0.2 -13.6 0.8 Q-8 3.1 -2 3.6 Q4 3.8 8.5 2.9 Q12.5 2.2 14.2 1.3 Q15 0.9 15 0.2 Z" fill="#e6efe9" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate" begin="-0.35s"
                        values="11 -13.9 -1;-11 -13.9 -1;11 -13.9 -1" keyTimes="0;0.5;1"
                        dur="0.9s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M-13.9 -1.3 Q-16.6 -4.6 -19.9 -5.6 Q-20.5 -5.7 -20.1 -4.5 Q-18.7 -1.7 -17 -0.8 Q-18.4 0.7 -19.4 3 Q-19.8 4 -18.7 3.8 Q-16 3.1 -13.7 0.9 Q-13.3 -0.2 -13.9 -1.3 Z" fill="#e6efe9" />
                    </g>
                    <path d="M7.6 2.8 Q5.4 6.2 3.6 7.5 Q3 8 3.4 6.5 Q4.6 4.1 5.6 3 Z" fill="#c3d8cc" />
                    <path d="M8.6 2.4 Q2 3.3 -6 2.8 Q-10.5 2.4 -13.2 1" fill="none" stroke="#274b57" strokeWidth="0.5" strokeLinecap="round" opacity="0.3" />
                    <path d="M14.7 0.9 Q11.2 2 8 1.8" fill="none" stroke="#274b57" strokeWidth="0.55" strokeLinecap="round" opacity="0.7" />
                    <circle cx="11" cy="-0.9" r="0.85" fill="#274b57" />
                  </g>
                </g>
              </g>
              {/* dolphin two's splashes — out at (322,674),
                  under at (418,681) */}
              <g>
                <g transform="translate(322,674)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.609;0.615;0.632;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.610;0.632;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.609;0.613;0.622;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
                <g transform="translate(418,681)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.694;0.700;0.717;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.695;0.717;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.694;0.698;0.707;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
              </g>
              <g opacity="0">
                <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                  values="0;0;0.75;0.75;0;0" keyTimes="0;0.624;0.646;0.709;0.726;1" />
                <g>
                  <animateMotion dur="109s" repeatCount="indefinite" rotate="auto"
                    path="M 314,650 Q 362,602 410,657"
                    keyPoints="0;0;1;1" keyTimes="0;0.624;0.709;1" calcMode="linear" />
                  <g transform="scale(0.72)">
                    <path d="M15 0.2 Q13.5 -2.6 10.5 -3.6 Q6 -4.9 2.5 -4.9 Q1.2 -8.8 -1.8 -9.6 Q-2.6 -9.7 -2.4 -8.2 Q-2 -5.6 -3.5 -4.7 Q-8 -3.9 -12 -2.4 Q-13.8 -1.7 -14.6 -1.1 Q-13.9 0.2 -13.6 0.8 Q-8 3.1 -2 3.6 Q4 3.8 8.5 2.9 Q12.5 2.2 14.2 1.3 Q15 0.9 15 0.2 Z" fill="#e6efe9" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate" begin="-0.6s"
                        values="11 -13.9 -1;-11 -13.9 -1;11 -13.9 -1" keyTimes="0;0.5;1"
                        dur="0.9s" repeatCount="indefinite" calcMode="linear" />
                      <path d="M-13.9 -1.3 Q-16.6 -4.6 -19.9 -5.6 Q-20.5 -5.7 -20.1 -4.5 Q-18.7 -1.7 -17 -0.8 Q-18.4 0.7 -19.4 3 Q-19.8 4 -18.7 3.8 Q-16 3.1 -13.7 0.9 Q-13.3 -0.2 -13.9 -1.3 Z" fill="#e6efe9" />
                    </g>
                    <path d="M7.6 2.8 Q5.4 6.2 3.6 7.5 Q3 8 3.4 6.5 Q4.6 4.1 5.6 3 Z" fill="#c3d8cc" />
                    <path d="M8.6 2.4 Q2 3.3 -6 2.8 Q-10.5 2.4 -13.2 1" fill="none" stroke="#274b57" strokeWidth="0.5" strokeLinecap="round" opacity="0.3" />
                    <path d="M14.7 0.9 Q11.2 2 8 1.8" fill="none" stroke="#274b57" strokeWidth="0.55" strokeLinecap="round" opacity="0.7" />
                    <circle cx="11" cy="-0.9" r="0.85" fill="#274b57" />
                  </g>
                </g>
              </g>
              {/* dolphin three's splashes — out at (314,650),
                  under at (410,657) */}
              <g>
                <g transform="translate(314,650)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.621;0.627;0.644;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.622;0.644;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.621;0.625;0.634;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
                <g transform="translate(410,657)">
                  <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.55;0;0" keyTimes="0;0.706;0.712;0.729;1" />
                    <animateTransform attributeName="transform" type="scale"
                      values="0.45;0.45;1.3;1.3" keyTimes="0;0.707;0.729;1" calcMode="linear" />
                  </ellipse>
                  <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                    <animate attributeName="opacity" dur="109s" repeatCount="indefinite"
                      values="0;0;0.8;0;0" keyTimes="0;0.706;0.710;0.719;1" />
                    <path d="M0 0 L0 -6" />
                    <path d="M-2.5 -0.5 L-5.5 -4.5" />
                    <path d="M2.5 -0.5 L5.5 -4.5" />
                  </g>
                </g>
              </g>
              {/* THE WALL SEALS (Dec 4, 2026 — the floe
                  tableau came out on Jason's word, and his
                  clarification kept the seals, in a new
                  place: "I like the seals for jumping into
                  the water from the ice wall"). No island,
                  no walrus: TWO SEALS perch on a thin lip
                  of ice drawn in this layer at the disc's
                  southern rim (r 486–496, x 436–564), so
                  at reading distance they sit on the ice
                  wall's own top edge — the wall itself is
                  the sheet's, immediately behind the rim;
                  the lip is life-layer only, no land is
                  drawn and the map is untouched. One seal
                  rests at the lip's west end, turning its
                  head now and then and shuffling once in
                  its round; the other, on a slower round,
                  rouses at the east end, tips forward off
                  the wall, and dives into the southern
                  sea with the dolphins' own splash,
                  porpoises twice on a short swim
                  north-east, then sinks and is gone — the
                  exit rule over it as over all the rest.
                  Two rounds (150s / 110s), two phases,
                  never in unison. */}
              <g>
                <path d="M436 991.8 Q500 1000.2 564 991.8 L564 995 Q500 1003 436 995 Z" fill="#a8c8bf" opacity="0.55" />
                <path d="M436 982.7 Q500 990.8 564 982.7 L564 991.8 Q500 1000.2 436 991.8 Z" fill="#e9f1ea" />
                <path d="M452 984.6 Q500 990.4 548 984.6" fill="none" stroke="#f8fbf4" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
                {/* the resting seal — at the lip's west
                    end: it turns its head toward the water
                    once in its round, holds a breath, turns
                    back, and shuffles a step nearer the
                    edge before settling again. */}
                <g transform="translate(458,979)" opacity="0">
                  <animate attributeName="opacity" dur="150s" repeatCount="indefinite"
                    values="0;0;0.92;0.92;0;0" keyTimes="0;0.06;0.11;0.78;0.84;1" />
                  <g>
                    <animateTransform attributeName="transform" type="translate"
                      values="0 0;0 0;2.5 -0.5;2.5 -0.5;0 0;0 0"
                      keyTimes="0;0.60;0.64;0.70;0.74;1"
                      dur="150s" repeatCount="indefinite" calcMode="linear" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate"
                        values="0 14 -4;0 14 -4;8 14 -4;8 14 -4;0 14 -4;0 14 -4"
                        keyTimes="0;0.38;0.43;0.53;0.58;1"
                        dur="150s" repeatCount="indefinite" calcMode="linear" />
                      <g transform="scale(0.88)">
                        <path d="M-15 1.5 Q-16 -4.5 -10 -7 Q-2 -10 6 -8.8 Q13 -7.8 15.2 -3.8 Q16.2 -1.5 14.8 0.6 Q9 3.4 -1 3.8 Q-10 3.9 -15 1.5 Z" fill="#1d3542" />
                        <path d="M-14.6 -0.6 Q-19.2 -4.2 -21.8 -3.8 Q-20.2 -0.6 -18.2 0.8 Q-20.2 2.4 -21 4.8 Q-17.6 4.6 -14.9 1.9 Z" fill="#1d3542" />
                        <path d="M5.5 2.8 Q8.5 7 13 8.2 Q10.2 3.6 7.8 2.2 Z" fill="#152831" />
                        <path d="M-12 2.4 Q0 4.2 10 2" fill="none" stroke="#e8f2ec" strokeWidth="0.8" strokeLinecap="round" opacity="0.3" />
                        <circle cx="11.3" cy="-3.6" r="0.95" fill="#e8f2ec" opacity="0.95" />
                        <circle cx="15" cy="-2" r="0.8" fill="#0d1c24" />
                        <g stroke="#e8f2ec" strokeWidth="0.55" strokeLinecap="round" opacity="0.75" fill="none">
                          <path d="M13.4 -1.2 L17.8 -2.4" />
                          <path d="M13.6 -0.4 L18 -0.6" />
                          <path d="M13.4 0.4 L17.4 1.4" />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
                {/* the diving seal — at the lip's east
                    end. On its own slower round it rests,
                    rouses, shuffles to the edge, tips
                    forward off the wall and dives
                    nose-first into the southern sea,
                    porpoises twice on a short swim
                    north-east, then sinks and is gone —
                    the fade waits until it is well under. */}
                <g transform="translate(542,979)" opacity="0">
                  <animate attributeName="opacity" dur="110s" repeatCount="indefinite"
                    values="0;0;0.92;0.92;0;0" keyTimes="0;0.04;0.08;0.62;0.665;1" />
                  <g>
                    <animateTransform attributeName="transform" type="translate"
                      values="0 0;0 0;-2 -2;-4 -7;16 -26;34 -34;58 -40;76 -33;96 -39;112 -28;112 -28"
                      keyTimes="0;0.34;0.40;0.45;0.485;0.52;0.55;0.575;0.60;0.645;1"
                      dur="110s" repeatCount="indefinite" calcMode="linear" />
                    <g>
                      <animateTransform attributeName="transform" type="rotate"
                        values="0;0;-14;-20;-4;38;-18;16;-14;42;42"
                        keyTimes="0;0.34;0.40;0.45;0.485;0.52;0.55;0.575;0.60;0.645;1"
                        dur="110s" repeatCount="indefinite" calcMode="linear" />
                      <g transform="scale(0.95)">
                        <path d="M-15 1.5 Q-16 -4.5 -10 -7 Q-2 -10 6 -8.8 Q13 -7.8 15.2 -3.8 Q16.2 -1.5 14.8 0.6 Q9 3.4 -1 3.8 Q-10 3.9 -15 1.5 Z" fill="#1d3542" />
                        <path d="M-14.6 -0.6 Q-19.2 -4.2 -21.8 -3.8 Q-20.2 -0.6 -18.2 0.8 Q-20.2 2.4 -21 4.8 Q-17.6 4.6 -14.9 1.9 Z" fill="#1d3542" />
                        <path d="M5.5 2.8 Q8.5 7 13 8.2 Q10.2 3.6 7.8 2.2 Z" fill="#152831" />
                        <path d="M-12 2.4 Q0 4.2 10 2" fill="none" stroke="#e8f2ec" strokeWidth="0.8" strokeLinecap="round" opacity="0.3" />
                        <circle cx="11.3" cy="-3.6" r="0.95" fill="#e8f2ec" opacity="0.95" />
                        <circle cx="15" cy="-2" r="0.8" fill="#0d1c24" />
                        <g stroke="#e8f2ec" strokeWidth="0.55" strokeLinecap="round" opacity="0.75" fill="none">
                          <path d="M13.4 -1.2 L17.8 -2.4" />
                          <path d="M13.6 -0.4 L18 -0.6" />
                          <path d="M13.4 0.4 L17.4 1.4" />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
                {/* the diving seal's splashes — where it
                    lands at (576,945) as the dive comes in,
                    and the quiet ring where it goes back
                    under at (643,943) at the swim's end */}
                <g>
                  <g transform="translate(576,945)">
                    <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                      <animate attributeName="opacity" dur="110s" repeatCount="indefinite"
                        values="0;0;0.55;0;0" keyTimes="0;0.512;0.52;0.55;1" />
                      <animateTransform attributeName="transform" type="scale"
                        values="0.45;0.45;1.3;1.3" keyTimes="0;0.513;0.55;1" calcMode="linear" />
                    </ellipse>
                    <g stroke="#eef4ee" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0">
                      <animate attributeName="opacity" dur="110s" repeatCount="indefinite"
                        values="0;0;0.8;0;0" keyTimes="0;0.512;0.517;0.532;1" />
                      <path d="M0 0 L0 -6" />
                      <path d="M-2.5 -0.5 L-5.5 -4.5" />
                      <path d="M2.5 -0.5 L5.5 -4.5" />
                    </g>
                  </g>
                  <g transform="translate(643,943)">
                    <ellipse rx="10" ry="2.8" fill="none" stroke="#d8ecdf" strokeWidth="1.2" opacity="0">
                      <animate attributeName="opacity" dur="110s" repeatCount="indefinite"
                        values="0;0;0.5;0;0" keyTimes="0;0.61;0.617;0.648;1" />
                      <animateTransform attributeName="transform" type="scale"
                        values="0.45;0.45;1.3;1.3" keyTimes="0;0.611;0.648;1" calcMode="linear" />
                    </ellipse>
                  </g>
                </g>
              </g>
            </g>

            {/* THE WHOLE-EARTH GLOW (Nov 4, 2026) — unsaid:
                at a thousand visits across the whole world,
                the covenant bow rests on the disc's rim,
                drawn last among the disc's own marks so it
                settles over the rim itself. Nothing names
                it; the color is the whole statement. */}
            {worldGlow ? <WorldGlowRimMark filterId="hb-bow" /> : null}
            {/* THE LEGEND (Oct 29, 2026, Jason's crown — built
                first ON the disc, riding the Pacific water of the
                upper-left quadrant; MOVED the same night to a
                deep-sea strip directly beneath the disc, at
                Jason's word, when the fifth meaning — kindling —
                made five honest rows outgrow the ocean). The
                water was re-proven before the move: sampled
                against every country and subdivision path
                (MAP_SCALE applied, on a 2-unit grid), the largest
                empty rectangle in that patch runs ~260x256 units
                (the long way, ~304x204), while five rows at the
                legend's own 22-unit type with honest air between
                them need ~284 wide x ~320 tall — and the kindled
                line alone measures 289 wide at 22 units. On the
                disc the rows had to squeeze (two lines were set
                with textLength, a horizontal crush), and Jason,
                looking at his phone, saw the words crowd and
                overlap. So the key now stands under the disc at
                full map-column width — same deep-sea panel (its
                ground follows the sea's rim; #174a73 since the
                Nov 1, 2026 lighter-sea pass), same
                gold border — where every meaning gets its own
                line at full size and nothing is crushed. The
                disc's prose and aria label carry these meanings
                too, so the legend is reinforcement, not the sole
                carrier. */}
          </svg>
          {/* THE SEASONAL WREATH (Dec 10, 2026) — the garland
              ring on the disc's rim, a pure overlay seated on
              this same box (see components/MapWreath.tsx and
              SEASONAL_MAP_WREATH above). It stands BEFORE the
              zoom controls in DOM order, so the buttons paint
              above the greenery; it is pointer-events-none
              and aria-hidden, and it never zooms — the wreath
              dresses the disc's rim on the sheet, not the
              geography inside it. */}
          {SEASONAL_MAP_WREATH ? <MapWreath /> : null}
          {/* Zoom controls (Nov 6, 2026) — a quiet stack at the
              disc's lower right, in the day-stepping row's own
              styling. The reset appears only while zoomed. The
              buttons never cover the legend: they ride on the
              disc itself, where the sea is empty.
              (Named Nov 11, 2026, the name-tag audit: the bare
              + / − glyphs leaned on a naming sentence stranded
              at the disc's opposite corner, and "Full" never said
              what it restores. The words ride the buttons now —
              "+ Closer", "− Farther", "Whole map" — whispered in
              small sage type inside the same quiet pills, grown
              to an honest 44px tall. The sentence at bottom-left
              stays as it is, a second telling.) */}
          <div className="absolute bottom-2 right-2 hidden flex-col items-end gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => zoomStep(1.6)}
              disabled={zoom >= 4}
              aria-label="Zoom in on the map"
              className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-gold-500/30 bg-vineyard-950/80 px-3.5 text-cream-100 backdrop-blur-sm transition-colors hover:border-gold-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span aria-hidden="true" className="text-base font-semibold leading-none">
                +
              </span>
              <span className="text-[11px] font-medium text-sage-200">
                Closer
              </span>
            </button>
            <button
              type="button"
              onClick={() => zoomStep(1 / 1.6)}
              disabled={zoom <= 1}
              aria-label="Zoom out on the map"
              className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-gold-500/30 bg-vineyard-950/80 px-3.5 text-cream-100 backdrop-blur-sm transition-colors hover:border-gold-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span aria-hidden="true" className="text-base font-semibold leading-none">
                −
              </span>
              <span className="text-[11px] font-medium text-sage-200">
                Farther
              </span>
            </button>
            {zoom > 1 && (
              <button
                type="button"
                onClick={zoomReset}
                aria-label="Reset the map to the whole view"
                className="flex h-11 items-center justify-center rounded-full border border-cream-100/20 bg-vineyard-950/80 px-3.5 text-[11px] font-medium text-sage-200 backdrop-blur-sm transition-colors hover:border-gold-400/60 hover:text-cream-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
              >
                Whole map
              </button>
            )}
          </div>
          <p aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 hidden text-[11px] text-sage-300/70 sm:block">
            Pinch or use + / − to look closer
          </p>
          </div>
            </div>
          </div>
          </div>
          {/* Day stepping (Oct 24, 2026) — one slim row in the
              card's own language: step back a day, step forward,
              and a quiet way home to today. It renders only while
              the live record is flowing and holds more than today
              alone; the map above answers each step from that
              day's own rows in the history. (Moved Dec 12, 2026
              — Jason: the row stood under the caption, where by
              the time a reader reached it the map was already
              scrolled past; it stands directly under the framed
              map now, in the map's own moment. The phone zoom
              row below follows it, ahead of the words.) */}
          {browsingAvailable && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => stepDay(-1)}
                disabled={!canStepBack}
                aria-label="Show the previous day on the map"
                className="min-h-11 rounded-full border border-gold-500/25 bg-vineyard-950/60 px-4 py-2 text-sm text-cream-100 transition-colors hover:border-gold-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ‹ Previous day
              </button>
              <span
                aria-live="polite"
                className="min-w-44 text-center text-sm font-semibold text-cream-50"
              >
                {browsedDay
                  ? `${weekdayOf(shownDate)}, ${longDate(shownDate)}`
                  : `Today — ${weekdayOf(shownDate)}, ${longDate(shownDate)}`}
              </span>
              <button
                type="button"
                onClick={() => stepDay(1)}
                disabled={!canStepForward}
                aria-label="Show the next day on the map"
                className="min-h-11 rounded-full border border-gold-500/25 bg-vineyard-950/60 px-4 py-2 text-sm text-cream-100 transition-colors hover:border-gold-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next day ›
              </button>
              {browsedDay && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  aria-label="Return the map to today"
                  className="min-h-11 rounded-full border border-cream-100/20 px-4 py-2 text-sm text-sage-300 transition-colors hover:border-gold-400/60 hover:text-cream-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
                >
                  Today
                </button>
              )}
            </div>
          )}
          {/* Zoom controls, phone seat (Dec 1, 2026 — Jason, on
              his phone: the overlay stack "kind of cover[s] up
              the map" when he shows the app to people). On phone
              widths the overlay stack and its hint above are
              hidden, and the same three controls stand in a
              plain row UNDER the framed map instead — nothing
              sits on the world. From sm up, the overlay stack
              rides the disc's lower right as before. The framed
              sheet also bleeds to the card's full width on
              phones now (the figure's -mx-6 above), so the map
              itself renders a little bigger where it was hardest
              to see. */}
          <div className="mt-3 flex items-center justify-center gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => zoomStep(1.6)}
              disabled={zoom >= 4}
              aria-label="Zoom in on the map"
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-gold-500/30 bg-vineyard-950/80 px-4 text-cream-100 transition-colors hover:border-gold-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span aria-hidden="true" className="text-base font-semibold leading-none">
                +
              </span>
              <span className="text-[11px] font-medium text-sage-200">
                Closer
              </span>
            </button>
            <button
              type="button"
              onClick={() => zoomStep(1 / 1.6)}
              disabled={zoom <= 1}
              aria-label="Zoom out on the map"
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-gold-500/30 bg-vineyard-950/80 px-4 text-cream-100 transition-colors hover:border-gold-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span aria-hidden="true" className="text-base font-semibold leading-none">
                −
              </span>
              <span className="text-[11px] font-medium text-sage-200">
                Farther
              </span>
            </button>
            {zoom > 1 && (
              <button
                type="button"
                onClick={zoomReset}
                aria-label="Reset the map to the whole view"
                className="flex min-h-11 items-center justify-center rounded-full border border-cream-100/20 bg-vineyard-950/80 px-4 text-[11px] font-medium text-sage-200 transition-colors hover:border-gold-400/60 hover:text-cream-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
              >
                Whole map
              </button>
            )}
          </div>
          {/* THE ACKNOWLEDGMENT (Dec 1, 2026 — the crowned
              proof's band, standing with the map as in the
              proof): the errand named in words under the
              sheet — the picture never carries meaning alone.
              The four themselves stay unnamed, here as
              everywhere on the map. */}
          <p className="mt-4 px-2 text-center font-display text-base leading-snug text-cream-100 sm:text-lg">
            Four angels at the four corners of the earth, holding
            the four winds
            <span className="mt-1 block font-body text-sm font-normal text-sage-300 sm:text-[15px]">
              — held, until the servants of God are sealed ·
              Revelation 7:1–3
            </span>
          </p>
          <figcaption className="mt-2 text-center text-sm text-sage-300">
            {gathering ? (
              "Gathering today's count — the lights kindle as the count comes in."
            ) : browsedDay ? (
              shownCount > 0 ? (
                <>
                  {fmt(shownCount)}{" "}
                  {shownCount === 1 ? "chapter" : "chapters"} read or heard
                  on {longDate(browsedDay.date)}
                  {shownPlaces > 0 && (
                    <>
                      {" "}
                      in {fmt(shownPlaces)}{" "}
                      {shownPlaces === 1 ? "place" : "places"}
                    </>
                  )}
                  {shownBooks > 0 && (
                    <>
                      {" "}
                      — and {fmt(shownBooks)} whole{" "}
                      {shownBooks === 1 ? "book" : "books"} finished
                    </>
                  )}{" "}
                  —{" "}
                  {mapRows.length > 0
                    ? "each light on the map, a neighbor."
                    : "the place was not recorded that day."}
                </>
              ) : mapRows.length > 0 ? (
                <>
                  No chapters were counted on {longDate(browsedDay.date)} —
                  but the app was opened, and those places rest on the
                  map as faint embers.
                </>
              ) : (
                <>
                  The world at rest on {longDate(browsedDay.date)} — no
                  chapters were counted that day.
                </>
              )
            ) : todayCount > 0 ? (
              <>
                {fmt(todayCount)}{" "}
                {todayCount === 1 ? "chapter" : "chapters"} read or heard
                today, {longDate(today.date)}
                {shownPlaces > 0 && (
                  <>
                    {" "}
                    in {fmt(shownPlaces)}{" "}
                    {shownPlaces === 1 ? "place" : "places"}
                  </>
                )}
                {shownBooks > 0 && (
                  <>
                    {" "}
                    — and {fmt(shownBooks)} whole{" "}
                    {shownBooks === 1 ? "book" : "books"} finished
                  </>
                )}{" "}
                — each light on the map, a neighbor.
              </>
            ) : mapRows.length > 0 ? (
              <>
                No chapters counted yet today — but the app has been
                opened, and those places rest on the map as faint
                embers.
              </>
            ) : (
              "The world at rest — its lights kindle as neighbors read."
            )}
          </figcaption>
          <p className="mt-2 text-center text-sm text-cream-100/85">
            {mapRows.length > 0
              ? anyEmber
                ? "Each light is a place where the Word was opened — a country in its own shape, or, where the place was recorded more closely, a division within it, lit in its own shape while its country rests as a faint ember."
                : "Each light is a country where the Word was opened."
              : "Country lights join as the count gathers them — each light will mark a country where the Word was opened."}
            {anyHalo
              ? " A green ring — book finished here today."
              : ""}
            {anyHundredfold
              ? ` A gold ring — the hundredfold: 100 chapters read or heard here ${shownWhen}.`
              : ""}
            {anyTwofold
              ? ` Two gold rings — two hundred chapters read or heard here ${shownWhen}: to God be the glory, and thanks to the homes that opened the Word there.`
              : ""}
            {anyStillKnocking
              ? ` A purple glow — still knocking: 100 visits here ${shownWhen}.`
              : ""}
            {anyWatchHonor
              ? ` A blue play mark — ten or more videos watched here ${shownWhen}.`
              : ""}
            {answeredNames.length
              ? ` Prayed for — and then they read: ${answeredNames.join(", ")} — ${
                  answeredNames.length === 1
                    ? "a prayer answered"
                    : "prayers answered"
                }: the Word was opened there today, after prayer, and a small gold ring rests at each light.`
              : ""}
            {prayerLightOn
              ? " A warm, candle-like light rests on the Philippines — praying for you: it marks prayer, not a count."
              : ""}
          </p>
          {/* The tending note (Jason, Oct 23, 2026): while the live
              count is unreachable and the card stands on its resting
              snapshot, readers are told plainly that the lights are
              being tended — reading and listening themselves never
              pause. It renders ONLY in that fallback state (settled,
              not live) and removes itself the moment real counts
              return; it is never shown beside live numbers. */}
          {settled && !liveActive && (
            <p className="mx-auto mt-4 max-w-xl rounded-xl border border-gold-500/20 bg-vineyard-950/60 px-4 py-3 text-center text-sm leading-relaxed text-cream-100/90">
              {
                "The lights are resting while we tend them — reading and listening carry on as always, and the map will glow again soon."
              }
            </p>
          )}
        </figure>

        {/* THE PARAGRAPH, IN LIVE TEXT (Dec 15, 2026 — Jason):
            the Revelation passage that stood lettered on the
            sheet's bottom band was, in his words, "already kind
            of blurry and we can put that somewhere it can be
            read more clearly." The sheet was re-issued with
            that band restored to plain deep-green ground, and
            the same words stand here as real text directly
            below the panel — crisp at every size. The wording
            is transcribed verbatim from the sheet itself,
            including its "ascend" (the sheet's own reading,
            kept as it stood). */}
        <div className="mx-auto mt-8 max-w-2xl px-2 text-center">
          <p className="font-body text-base leading-relaxed text-cream-100/90 sm:text-lg">
            After this, I saw four angels standing at the four
            corners of the earth, holding the four winds of the
            earth, so that no wind would blow on the earth, or on
            the sea, or on any tree. I saw another angel ascend
            from the sunrise, having the seal of the living God.
            He cried with a loud voice to the four angels to whom
            it was given to harm the earth and the sea, saying,
            “Don’t harm the earth, the sea, or the trees, until
            we have sealed the bondservants of our God on their
            foreheads!”
          </p>
          <p className="mt-4 font-display text-sm tracking-[0.3em] text-cream-100 sm:text-base">
            REVELATION 7:1–3
          </p>
          <p className="mt-2 font-display text-base italic text-gold-300 sm:text-lg">
            Scripture that supports this Earth Model.
          </p>
        </div>

        {/* THE LEGEND STRIP (Oct 29, 2026) — the map's key,
            standing in its own deep-sea panel directly beneath
            the disc (moved off the disc the same night it gained
            its fifth row; see the note inside the SVG above for
            the proven geometry). The meanings — five from
            Oct 29, 2026, a sixth, the hundredfold's gold ring,
            from Oct 30, 2026, and a seventh, still knocking's
            purple glow, from later that same night — each on
            its own line at full size, in a tidy grid that
            wraps with the column — no squeezed lines, no
            overlap at any width. The swatches are the marks
            themselves in miniature: the golden light with its
            bright heart, the steady ember, the ivory ring's
            double stroke, the same double stroke in the
            lights' gold for the hundredfold, a soft purple
            glow for still knocking, the ember turned warm red
            for kindling, and a small outline wearing its own
            blue inner trace. Still knocking stands beside
            kindled — the two visit marks together, the
            seeking family's two thresholds (75 and 100).
            (Nov 2, 2026: an eighth and ninth row — the
            prayer light's candle and the answered prayer's
            mark — the map's first marks that are not counts
            at all: a prayer kept, and a prayer answered.
            They close the key, in the order the story
            itself runs. Dec 1, 2026: the answered swatch
            was a miniature of the wide radiant burst; the
            burst is retired, and the swatch now shows the
            small gold ring the place itself wears, as
            every swatch shows its own mark.)
            (Nov 1, 2026, the lighter-sea pass: the panel
            follows the sea's rim as it was designed to —
            #0b2836 → #174a73 — and the strip takes the
            figure's own size treatment, -mx-4 on phones and
            max-w-3xl from sm up, so the key still stands at
            the map column's full width under the disc.)
            (Nov 4, 2026: a tenth row — the watch honor, the
            video family's crown: a blue play badge for ten
            videos watched in a place in a day, standing
            directly after the plain "Video watched" row it
            crowns, among the day-feats; the two prayer rows
            still close the key, in the order the story runs.)
            (Dec 4, 2026: the strip's flat rim-blue ground
            gives way to the painted water itself — Jason:
            "Must change the legend portion to look the same
            as the water" — a plain rectangle of the disc's
            refined painted field as the panel's background,
            under a soft dark veil so the key's words and
            swatches keep their contrast; the flat #174a73
            stays beneath as the load-time fallback color.
            Later the same day the strip's rectangle takes
            the blue pass like every other surface — Jason:
            "a bit more on the blue side than green" — at
            the fresh address map-sea-strip-blue-2026-12-04
            .webp; and later still the swirl pass, at
            map-sea-strip-swirl-2026-12-04.webp; and later
            still the merge pass — the two styles blended
            into real, transparent-looking water, at
            map-sea-strip-real-2026-12-04.webp. And last,
            the real water (Dec 4, 2026): the strip now
            wears a true frame of the live footage itself,
            cropped from the disc's still (SEA_STRIP_STILL,
            lib/sea-assets.ts), under the same soft veil —
            the key reads over the same water the map
            swims in. Later still, the strip's sea MOVES
            — Jason: "and maybe even the legend" — the
            same loop cropped in strip space plays over
            the still under the same veil, the layers
            seated absolutely inside the panel so the
            key's words never shift (components/
            SeaMotion.tsx); the still stands as poster,
            reduced-motion sea and fallback, and the
            flat #174a73 still waits beneath all of it.)
            (Dec 20, 2026: an eleventh row — the Bible crown,
            the honor that shipped this morning, keyed at last:
            the white-gold crown itself in miniature, seated
            with the reading feats in the story's own ascent —
            a book finished, a hundred chapters, two hundred,
            and now the whole Bible — while the two prayer rows
            still close the key. The same day's third size pass
            widens the strip with the whole map column,
            max-w-3xl → max-w-4xl from sm up, so the key keeps
            standing at the column's full width under the disc.) */}
        <div
          className="relative -mx-4 mt-6 overflow-hidden rounded-2xl border border-transparent sm:mx-auto sm:max-w-4xl"
          style={{ backgroundColor: "#174a73" }}
        >
          <SeaStripMedia still={SEA_STRIP_STILL} video={SEA_STRIP_VIDEO} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl border border-gold-500/25"
          />
          <div className="relative px-5 py-5 sm:px-6">
          <h3 className="text-base font-semibold text-[#e8d9ae]">
            How to read this map:
          </h3>
          <ul className="mt-4 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <circle cx="13" cy="13" r="10" fill="#e4b95c" fillOpacity="0.55" stroke="#ffe1a1" strokeWidth="1" strokeOpacity="0.6" />
                <circle cx="13" cy="13" r="3.8" fill="#fff3c4" />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                Word read or heard here
              </span>
            </li>
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <circle cx="13" cy="13" r="10" fill="#e4b95c" fillOpacity="0.18" stroke="#ffe1a1" strokeWidth="1.2" strokeOpacity="0.68" />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                App opened here — brightens with visits
              </span>
            </li>
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <circle cx="13" cy="13" r="9.5" fill="none" stroke="#aede59" strokeWidth="2.3" strokeOpacity="0.28" />
                <circle cx="13" cy="13" r="9.5" fill="none" stroke="#aede59" strokeWidth="1.1" strokeOpacity="0.9" />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                Book finished here today
              </span>
            </li>
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <circle cx="13" cy="13" r="9.5" fill="none" stroke="#e4b95c" strokeWidth="3.4" strokeOpacity="0.2" />
                <circle cx="13" cy="13" r="9.5" fill="none" stroke="#e4b95c" strokeWidth="1.7" strokeOpacity="0.9" />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                Hundredfold — 100 chapters in a day
              </span>
            </li>
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <circle cx="13" cy="13" r="11" fill="none" stroke="#e4b95c" strokeWidth="2.6" strokeOpacity="0.2" />
                <circle cx="13" cy="13" r="11" fill="none" stroke="#e4b95c" strokeWidth="1.3" strokeOpacity="0.9" />
                <circle cx="13" cy="13" r="6.8" fill="none" stroke="#e4b95c" strokeWidth="2.2" strokeOpacity="0.2" />
                <circle cx="13" cy="13" r="6.8" fill="none" stroke="#e4b95c" strokeWidth="1.1" strokeOpacity="0.9" />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                The hundredfold, twice — 200 chapters in a day
              </span>
            </li>
            {/* THE CROWN ROW (Dec 20, 2026): the whole-Bible
                honor keyed in the map's own key — the crown
                itself in miniature (BibleCrownMark's own
                geometry and its one color constant, BIBLE_CROWN),
                seated with the reading feats in their ascent.
                No "today" in its line: the crown reads all-time
                completions and, once earned, a place keeps it. */}
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <circle cx="13" cy="13" r="8.6" fill={BIBLE_CROWN} opacity="0.2" />
                <path
                  d="M 5.8 16.4 L 5.8 9.2 L 9.6 12.6 L 13 7.8 L 16.4 12.6 L 20.2 9.2 L 20.2 16.4 Z"
                  fill={BIBLE_CROWN}
                  stroke="#0c1f16"
                  strokeWidth="1.1"
                  strokeOpacity="0.85"
                  strokeLinejoin="round"
                />
                <path
                  d="M 5.8 16.4 L 20.2 16.4"
                  stroke="#0c1f16"
                  strokeWidth="1.1"
                  strokeOpacity="0.85"
                />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                Whole Bible finished here
              </span>
            </li>
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <circle cx="13" cy="13" r="10.5" fill="#a855f7" fillOpacity="0.22" />
                <circle cx="13" cy="13" r="7" fill="#a855f7" fillOpacity="0.5" stroke="#c084fc" strokeWidth="1.2" strokeOpacity="0.9" />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                Still Knocking — 100 visits in a day
              </span>
            </li>
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <circle cx="13" cy="13" r="10" fill="#d9482f" fillOpacity="0.35" stroke="#f0664a" strokeWidth="1.4" strokeOpacity="0.94" />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                Kindled — 75 visits in a day
              </span>
            </li>
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <rect x="3" y="3" width="20" height="20" rx="4" fill="none" stroke="#e8d9ae" strokeWidth="1.4" strokeOpacity="0.8" />
                <rect x="6" y="6" width="14" height="14" rx="3" fill="none" stroke="#8fd8ff" strokeWidth="1.8" />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                Video watched
              </span>
            </li>
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <circle cx="13" cy="13" r="10" fill="#8fd8ff" stroke="#0c1f16" strokeWidth="1.1" strokeOpacity="0.85" />
                <path d="M11 8.6 L18.6 13 L11 17.4 Z" fill="#10281c" />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                Ten videos watched in a day
              </span>
            </li>
            {/* THE PRAYING-HANDS LEGEND ROW, REMOVED
                (Nov 12, 2026 — Jason's ruling): the hands
                it explained no longer render on the map —
                they were blocking the view of the places
                where people are actually reading — so the
                row goes with them until the rendering is
                rethought. */}
            <li className="flex items-center gap-3">
              <svg
                viewBox="0 0 26 26"
                aria-hidden="true"
                focusable="false"
                className="h-[26px] w-[26px] shrink-0"
              >
                <circle cx="13" cy="13" r="8.5" fill="none" stroke="#fff3c4" strokeWidth="3" strokeOpacity="0.22" />
                <circle cx="13" cy="13" r="8.5" fill="none" stroke="#fff3c4" strokeWidth="1.6" strokeOpacity="0.95" />
                <circle cx="13" cy="13" r="3.6" fill="#fff8dc" />
              </svg>
              <span className="text-[15px] leading-snug text-[#f6efdb]">
                Prayer answered — the Word opened here after prayer
              </span>
            </li>
          </ul>
          </div>
        </div>

        {/* A CLOSER LOOK (Oct 29, 2026, Jason's crown — see
            US_PANEL_VIEWBOX above): the United States enlarged
            and horizontal in its own deep-sea panel directly
            under the disc, carrying the shown day's own marks —
            the same rows, the same treatments, the same helpers
            as the disc (full golden light with its bright core,
            the opens-only ember with its graduated rim, the blue
            inner trace, the ivory ring, the hundredfold's gold
            ring, the still-knocking purple glow), so stepping
            the day steps the panel too. The
            panel names data resolution
            as its only reason; it carries no flag and no
            patriotic dressing (Jason's hard rule).
            (Nov 1, 2026: the panel's deep-sea ground follows
            the sea's rim, #0b2836 → #174a73, per the
            lighter-sea pass — panel and rim stay one color.
            Third pass, later Nov 1, 2026 — Jason, loving the
            new ocean: "maybe change the color of it on the
            United States one down below": the panel's MAP now
            carries its own sea — the disc's very gradient
            (hb-sea-us, the same three stops in panel space)
            laid behind the states, so the water inside the
            map is the ocean itself, not the flat rim blue;
            the panel's surrounding ground stays the rim blue
            as crowned, and the gradient's own corners land on
            that same rim color, so the seam is invisible. The
            states wear the disc's new dark earth too — see
            the ground layer's dark-earth note.) */}
        <div
          className="mx-auto mt-10 max-w-4xl rounded-2xl border border-gold-500/25 px-4 py-6 sm:px-6"
          style={{ backgroundColor: "#174a73" }}
        >
          <h3 className="text-center font-display text-xl text-cream-50">
            A closer look: the United States
          </h3>
          <figure role="img" aria-label={closerLookLabel} className="mt-4">
            {/* THE PANEL'S SEA SANDWICH (Dec 12, 2026 — the
                iOS fix, the disc's own pattern; the layer law
                lives in components/SeaDisc.tsx): the panel's
                water used to ride inside the SVG below in a
                <foreignObject> (SeaRect), which iOS Safari
                renders unclipped at its unscaled size. The
                panel now stacks the same three plain layers:
                this underlay SVG (the panel's gradient and
                still, native SVG), the HTML video layer, and
                the states' SVG above, given position so it
                paints last. The gradient and the sea clip
                live in the underlay — their only painters
                moved with them. Nothing painted has changed.
                The three layers ride in their own relative
                wrapper, so the absolute layers size to the
                panel's box alone — never to the figure,
                whose figcaption stands below the panel. */}
            <div className="relative">
            <svg
              viewBox={US_PANEL_VIEWBOX}
              aria-hidden="true"
              focusable="false"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <radialGradient id="hb-sea-us" gradientUnits="userSpaceOnUse" cx="345.5" cy="476" r="94">
                  <stop offset="0%" stopColor="#2a7ab0" />
                  <stop offset="55%" stopColor="#1f6395" />
                  <stop offset="100%" stopColor="#174a73" />
                </radialGradient>
                <clipPath id="hb-us-sea-clip">
                  <rect x="267" y="426" width="157" height="100" />
                </clipPath>
              </defs>
              <rect x="267" y="426" width="157" height="100" fill="url(#hb-sea-us)" />
              <image
                href={SEA_US_STILL}
                x="267"
                y="426"
                width="157"
                height="100"
                clipPath="url(#hb-us-sea-clip)"
                preserveAspectRatio="none"
              />
            </svg>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <SeaVideo
                still={SEA_US_STILL}
                video={SEA_US_VIDEO}
                className="h-full w-full"
              />
            </div>
            <svg
              viewBox={US_PANEL_VIEWBOX}
              aria-hidden="true"
              focusable="false"
              className="relative w-full"
            >
              <defs>
                <filter id="hb-soft-us" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="7" />
                </filter>
                {/* the panel's own sea gradient (hb-sea-us —
                    the disc's ocean gradient in the panel's
                    own coordinates, third pass, Nov 1, 2026)
                    and the sea clip (hb-us-sea-clip) live in
                    the underlay SVG above this one now
                    (Dec 12, 2026, the iOS fix — see the sea
                    sandwich note there); their painters moved
                    with them. */}
              </defs>
              {/* the ocean inside the panel's map — the
                  gradient rect, the still, and (since later
                  Dec 4, 2026) the moving water — paints in
                  the underlay SVG and the HTML layer beneath
                  this SVG now (Dec 12, 2026, the iOS fix; see
                  the sea sandwich note above the figure). The
                  painted water's own history stands below. */}
              {/* the painted water in the panel (Dec 4, 2026 —
                  Jason: "make the water the same on the US
                  version"): the disc's refined painted sea,
                  built in panel space as its own texture
                  (map-sea-us-painting-2026-12-04.webp) over
                  this gradient and under the states. SEA ONLY,
                  by the same preserve rule as the disc: inside
                  the states' preserve band the texture IS this
                  panel gradient, so the states (0.62 over it)
                  render pixel-identical — verified numerically
                  at build, 0 differing pixels over the eroded
                  states mask. The gradient rect stays beneath
                  as the load-time fallback. (Later the same
                  day the panel takes the blue pass with every
                  other surface — Jason: "a bit more on the
                  blue side than green" — at the fresh address
                  map-sea-us-blue-2026-12-04.webp; and later
                  still the swirl pass, at map-sea-us-swirl-
                  2026-12-04.webp; and later still the merge
                  pass — the painting and the sphere blended
                  into real, transparent-looking water, its
                  shallows glassy at the states' shores and
                  its body deepening offshore — at
                  map-sea-us-real-2026-12-04.webp — the states
                  re-proven pixel-identical over each.) */}
              {/* (Dec 4, 2026, the real water: the panel
                  keeps a STILL sea — a true frame of the
                  live footage, cropped from the same frame
                  the disc wears (see lib/sea-assets.ts), so
                  the closer look and the disc are one water.
                  The states above it are untouched.) */}
              {/* (Dec 4, 2026, later — the panel's sea
                  MOVES: Jason: "I think America's map water
                  should move too." The same loop, cropped
                  in panel space as the still was, plays
                  over the still inside the same clip (the
                  SeaDisc pattern in a rect, components/
                  SeaMotion.tsx); the still stands as
                  poster, reduced-motion sea and fallback.
                  The states above render opaque over both
                  — the water lives only in the panel's
                  water, and no state ever shows it
                  through.) */}
              {/* (Dec 12, 2026: the SeaRect that stood here —
                  the still and the loop inside this SVG — is
                  retired with the iOS fix; both paint beneath
                  this SVG now, in the underlay and the HTML
                  layer. The states above never moved.) */}
              <g transform={US_PANEL_TRANSFORM}>
                {/* every mainland state + DC, quiet — the same
                    dark earth the disc's land wears (third
                    pass, Nov 1, 2026: #5f5430 at 0.62, a touch
                    quieter than the disc's 0.78 as the panel's
                    base always sat a step under the disc's;
                    its state-vs-sea separation measured
                    ~21 ΔE, up from ~12 on the old flat ground,
                    and every panel mark re-proven over it —
                    see the ground layer's dark-earth note) */}
                {US_PANEL_STATES.map(({ code, geo }) => (
                  <g key={`us-base-${code}`}>
                    <title>{geo.name}</title>
                    {/* LAND IS SOLID in the panel too (Jason,
                        Dec 4, 2026, after the disc fix: "USA map
                        is still showing the ocean behind its
                        transparency" — the panel's base sat at
                        0.62, the last painted-era translucency.
                        The states now render FULLY OPAQUE like
                        every other land on the map; no sea shows
                        through a state. */}
                    <path
                      d={geo.path}
                      fill="#5f5430"
                      fillRule="evenodd"
                      stroke="#e8d9ae"
                      strokeWidth="0.6"
                      strokeOpacity="0.34"
                    />
                  </g>
                ))}
                {/* still knocking — the disc's purple glow,
                    under the panel's lights as on the disc:
                    a hundred or more visits in the shown day,
                    steady, in any chapter state. WITHIN
                    BORDERS here too (Oct 30, 2026, Jason's
                    ruling): the state's shape filled unblurred
                    under its light, and its purple inner trace
                    drawn above the lights in the layer below —
                    no halo, no spill past the state line. */}
                {usShownSubdivisions.map((s) =>
                  subStillKnockingOn(s) && s.geo ? (
                    <StillKnockingGlowMark
                      key={`us-knocking-${s.code}`}
                      d={s.geo.path}
                      withinBorders
                      label={stillKnockingTitle(s.name)}
                      filterId="hb-soft-us"
                    />
                  ) : null
                )}
                {/* the shown day's lit states — the disc's full
                    treatment at this larger scale: glow, golden
                    fill, breathing, and the bright core at the
                    state's own center */}
                {usShownSubdivisions.map((s, i) =>
                  s.geo && s.total > 0 ? (
                    <g
                      key={`us-sub-${s.code}`}
                      className="hb-glow"
                      style={{ animationDelay: `${((i + 2) % 5) * 0.9}s` }}
                    >
                      <title>
                        {subdivisionPhrase(s)}
                        {subHaloOn(s)
                          ? " — book finished here today; a green ring marks it"
                          : ""}
                        {subTwofoldOn(s)
                          ? ` — two hundred chapters read or heard here ${shownWhen}; two gold rings mark it`
                          : subHundredfoldOn(s)
                            ? ` — the hundredfold: a hundred chapters read or heard here ${shownWhen}; a gold ring marks it`
                            : ""}
                        {stillKnockingClause(s)}
                        {watchHonorFragment(watchHonorOn(s.code))}
                        {watchTitle(s)}
                      </title>
                      <path
                        d={s.geo.path}
                        fill="#ffdf8a"
                        fillRule="evenodd"
                        opacity={subdivisionGlow(s.total)}
                        filter="url(#hb-soft-us)"
                      />
                      <path
                        d={s.geo.path}
                        fill="#ffdf8a"
                        fillRule="evenodd"
                        fillOpacity={subdivisionFill(s.total)}
                        stroke="#ffe9b0"
                        strokeWidth="0.7"
                        strokeOpacity="0.55"
                      />
                      <circle cx={s.geo.cx} cy={s.geo.cy} r="6.5" fill="#ffdf8a" opacity="0.3" />
                      <circle cx={s.geo.cx} cy={s.geo.cy} r="2.6" fill="#fff3c4" />
                    </g>
                  ) : null
                )}
                {/* opens/watch-only states — the disc's ember:
                    faint and steady, its rim brightening with
                    visits; no glow, no breathing, no heart */}
                {usShownSubdivisions.map((s) =>
                  s.geo && s.total === 0 ? (
                    <g key={`us-ember-${s.code}`}>
                      <title>
                        {s.opens > 0
                          ? subdivisionOpenPhrase(s) + kindledClause(s) + stillKnockingClause(s) + watchHonorFragment(watchHonorOn(s.code)) + watchTitle(s)
                          : `${s.name} — a video was watched here ${shownWhen}; it rests as a faint ember, glowing a little brighter with visits, its rim brightening too${kindledClause(s)}${stillKnockingClause(s)}${watchHonorFragment(watchHonorOn(s.code))}`}
                      </title>
                      <path
                        d={s.geo.path}
                        fill={kindled(s) ? KINDLING_FILL : "#ffdf8a"}
                        fillRule="evenodd"
                        fillOpacity={
                          kindled(s)
                            ? KINDLING_FILL_OPACITY
                            : emberOpacityForOpens(allTimeOpensOfSubdivision(s))
                        }
                        stroke={kindled(s) ? KINDLING_RIM : "#ffe9b0"}
                        strokeWidth="1.0"
                        strokeOpacity={
                          kindled(s)
                            ? EMBER_STROKE_MAX_OPACITY
                            : emberStrokeForOpens(allTimeOpensOfSubdivision(s))
                        }
                      />
                    </g>
                  ) : null
                )}
                {/* STILL KNOCKING — THE PURPLE FILLS THE
                    STATE (Oct 31, 2026, Jason's ruling: "make
                    the still knocking fill the rest of the
                    state area with that purple"): above the
                    lights and embers, the knocking state's
                    whole area wears the purple as its body,
                    so the state reads purple at a glance.
                    Every honor keeps its seat ABOVE the fill:
                    the purple frame inside the border, the
                    blue watch trace, the gold hundredfold
                    ring, the ivory book ring. The under-light
                    glow fill still runs beneath as before;
                    this cap is what the eye meets. */}
                {usShownSubdivisions.map((s) =>
                  subStillKnockingOn(s) && s.geo ? (
                    <g key={`us-knocking-fill-${s.code}`}>
                      <title>{stillKnockingTitle(s.name)}</title>
                      <path
                        d={s.geo.path}
                        fill={STILL_KNOCKING_GLOW}
                        fillRule="evenodd"
                        fillOpacity="0.85"
                      />
                    </g>
                  ) : null
                )}
                {/* the still-knocking inner traces — the
                    disc's purple frame just inside the
                    border, above the panel's lights and
                    embers, below its traces and rings. The
                    panel shares the disc's world units, so
                    the frame keeps the same unit measure
                    there — and the panel is where it lives:
                    in a 157-unit viewBox across a phone's
                    width the band (visible 3→7 in: a
                    3-unit core at full strength, 1 unit of
                    graded shoulder) reads ~9–10px wide,
                    ~7px of it true purple — widened in the
                    fourth drawing (Oct 30) after the thin
                    trace read pale on Jason's phone. Blue
                    at the border, purple deeper in, the
                    two marks distinct where both are owed */}
                {usShownSubdivisions.map((s) =>
                  subStillKnockingOn(s) && s.geo ? (
                    <StillKnockingTraceMark
                      key={`us-knocking-trace-${s.code}`}
                      idKey={`panel-${s.code}`}
                      d={s.geo.path}
                    />
                  ) : null
                )}
                {/* the blue inner traces — the disc's own mark,
                    under its own clip ids for this panel */}
                {usShownSubdivisions.map((s) =>
                  s.watches > 0 && s.geo ? (
                    <WatchTraceMark
                      key={`us-watch-${s.code}`}
                      idKey={`panel-${s.code}`}
                      d={s.geo.path}
                      label={`${s.name} — a blue inner trace: a video was watched here ${shownWhen}`}
                    />
                  ) : null
                )}
                {/* THE TWOFOLD (Dec 1, 2026) — the second
                    gold ring in the panel, drawn before the
                    hundredfold rings so the two nest here as
                    they do on the disc: the country's outline
                    first when the United States encompasses
                    it, then the states' own — and the little
                    "200" seated on the outer ring, which this
                    larger scale seats on places the disc
                    cannot. */}
                {usCountryRow?.geo && countryTwofoldSignOn(usCountryRow) ? (
                  <TwofoldRingMark
                    key="us-twofold-US"
                    idKey="panel-US"
                    d={usCountryRow.geo.path}
                    label={twofoldTitle(usCountryRow.name)}
                  />
                ) : null}
                {usShownSubdivisions.map((s) =>
                  subTwofoldOn(s) && s.geo ? (
                    <TwofoldRingMark
                      key={`us-twofold-${s.code}`}
                      idKey={`panel-${s.code}`}
                      d={s.geo.path}
                      label={twofoldTitle(s.name)}
                    />
                  ) : null
                )}
                {/* THE HUNDREDFOLD ENCOMPASSES THE COUNTRY
                    (Jason, late Oct 31, 2026): when one of its
                    states bears the hundredfold, the gold ring
                    also outlines the whole United States down
                    here — the country's own border from the
                    same map geometry, drawn before the states'
                    own rings so each state keeps its crown
                    inside the country's. */}
                {usCountryRow?.geo && countryHundredfoldSignOn(usCountryRow) ? (
                  <HundredfoldRingMark
                    key="us-hundredfold-US"
                    idKey="panel-US"
                    d={usCountryRow.geo.path}
                    label={hundredfoldTitle(usCountryRow.name)}
                  />
                ) : null}
                {/* the hundredfold rings — the disc's gold ring,
                    drawn just before the ivory rings so the two
                    nest in the panel as they do on the disc:
                    ivory inside, gold outside */}
                {usShownSubdivisions.map((s) =>
                  subHundredfoldOn(s) && s.geo ? (
                    <HundredfoldRingMark
                      key={`us-hundredfold-${s.code}`}
                      idKey={`panel-${s.code}`}
                      d={s.geo.path}
                      label={hundredfoldTitle(s.name)}
                    />
                  ) : null
                )}
                {/* the ivory rings — the disc's double stroke,
                    resting outside the lights they honor */}
                {usShownSubdivisions.map((s) =>
                  subHaloOn(s) && s.geo ? (
                    <g key={`us-halo-${s.code}`}>
                      <title>{haloTitle(s.name)}</title>
                      <path
                        d={s.geo.path}
                        fill="none"
                        stroke="#aede59"
                        strokeWidth="2.3"
                        strokeOpacity="0.28"
                      />
                      <path
                        d={s.geo.path}
                        fill="none"
                        stroke="#aede59"
                        strokeWidth="1.0"
                        strokeOpacity="0.9"
                      />
                    </g>
                  ) : null
                )}
                {/* the watch honor — the disc's blue play
                    badge, at the shoulder of the state's own
                    heart, for a state whose shown day brought
                    ten or more video watches; drawn last among
                    the panel's marks, as on the disc */}
                {usShownSubdivisions.map((s) =>
                  watchHonorOn(s.code) && s.geo ? (
                    <WatchHonorMark
                      key={`us-watch-honor-${s.code}`}
                      cx={s.geo.cx}
                      cy={s.geo.cy}
                      label={watchHonorTitle(s.name)}
                    />
                  ) : null
                )}
                {/* THE PRAYER HANDS, REMOVED FROM THE
                    PANEL (Nov 12, 2026 — Jason's ruling):
                    the hands were blocking the view of the
                    places where people are actually
                    reading, so their rendering is off
                    until it is rethought. The knocking
                    record itself still stands — only the
                    drawing is gone. */}
              </g>
            </svg>
            </div>
            <figcaption className="mt-3 text-center text-sm text-sage-300">
              The same states, closer — recorded state by state.
            </figcaption>
          </figure>
        </div>

        {/* Counters */}
        <ul className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-4 lg:grid-cols-4">
          {tiles.map((t) => (
            <li
              key={t.label}
              className="rounded-xl border border-cream-100/10 bg-vineyard-950/60 px-4 py-5 text-center"
            >
              {t.value === null ? (
                <p className="flex min-h-9 items-center justify-center font-display text-lg text-sage-300">
                  Gathering the count…
                </p>
              ) : (
                <p className="font-display text-3xl text-gold-300">
                  {fmt(t.value)}
                </p>
              )}
              <p className="mt-1 text-sm font-semibold text-cream-50">
                {t.label}
              </p>
              <p className="mt-0.5 text-xs text-sage-300">{t.sub}</p>
            </li>
          ))}
        </ul>

        {settled && allQuiet && (
          <p className="mx-auto mt-6 max-w-xl text-center text-sm italic text-sage-300">
            {liveActive
              ? "The counting has only just begun — as the first neighbors open chapters, the map will kindle here within about a minute."
              : "The counting has only just begun — the first chapters opened here will appear tomorrow morning, the way a farmer walks the rows and finds what grew in the night."}
          </p>
        )}

        {/* The shown day's live countries — counted as the Body
            reads, in plain text beside the map's silhouettes. At
            the live default this is "Today on the vine"; while day
            browsing it follows the map to the stepped-to day, under
            that day's date, with that day's own counts. */}
        {liveActive && vineRows.length > 0 && (
          <div aria-live="polite" className="mx-auto mt-10 max-w-3xl">
            <h3 className="text-center font-display text-xl text-cream-50">
              {browsedDay
                ? `${weekdayFullOf(shownDate)}, ${longDate(shownDate)} on the Vine`
                : "Today on the vine"}
            </h3>
            <ul className="mt-4 flex flex-wrap justify-center gap-2">
              {vineRows.map((c, i) => {
                // THE TWO-LINE CHIP (Oct 30, 2026, Jason's approved
                // fix): a chip carrying honor badges — book
                // finished, hundredfold, still knocking, and (from
                // Nov 4, 2026) the watch honor — sets its
                // stats on the first line and its honors on a line
                // of their own below, in their marks' own colors
                // (ivory for the book finished, the hundredfold
                // gold, the still-knocking purple). One line
                // holding all six segments
                // overflowed the phone's width and clipped the
                // place's own name — Florida, the first
                // hundredfold, read "lorida". Badgeless chips keep
                // the one-line form exactly; every line wraps
                // inside the pill and the name never shrinks, so
                // no chip can run off the edge again.
                const bookFinished = countryHaloOn(c);
                const hundredfoldSign = countryHundredfoldSignOn(c);
                const twofoldSign = countryTwofoldSignOn(c);
                const knockingSign = countryStillKnockingSignOn(c);
                const watchHonorSign = watchHonorOn(c.code);
                const honored = bookFinished || hundredfoldSign || knockingSign || watchHonorSign;
                return (
                <li
                  key={c.code}
                  className={
                    honored
                      ? "flex max-w-full flex-col items-center gap-y-0.5 rounded-full border border-gold-500/25 bg-vineyard-950/60 px-3.5 py-1.5 text-sm text-cream-100"
                      : "inline-flex max-w-full items-center rounded-full border border-gold-500/25 bg-vineyard-950/60 px-3.5 py-1.5 text-sm text-cream-100"
                  }
                >
                  <span className="flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                  {/* the row's light — breathing in step with its
                      silhouette on the map (v3.1.3); aria-hidden,
                      the text beside it carries the meaning. An
                      OPENS-ONLY row (Oct 27, 2026) rests as an
                      ember everywhere: its dot here is steady and
                      dim, and its text names opens as opens. A
                      WATCHES-ONLY row (Oct 29, 2026) rests as an
                      ember too — steady dot, and NO words at all
                      beside its name: the heart on the map and
                      the legend are its only telling (Jason's
                      ruling: no count words, no clutter). */}
                  {c.total === 0 ? (
                    <span
                      aria-hidden="true"
                      className="inline-block h-2 w-2 shrink-0 rounded-full bg-gold-300"
                      style={{ opacity: emberOpacityForOpens(allTimeOpensOf(c)) / 0.3 * 0.75 }}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="hb-glow inline-block h-2 w-2 shrink-0 rounded-full bg-gold-300"
                      style={{ animationDelay: `${(i % 5) * 0.9}s` }}
                    />
                  )}
                  <span className="shrink-0">{c.name}</span>
                  {c.total > 0 ? (
                    <span className="text-gold-300">
                      {fmt(c.total)} {c.total === 1 ? "chapter" : "chapters"} {shownWhen}
                    </span>
                  ) : c.opens > 0 ? (
                    <span className="text-gold-300">opened {shownWhen}</span>
                  ) : null}
                  {c.heard > 0 && (
                    <span className="text-sage-300">
                      {" "}
                      · {fmt(c.read)} read · {fmt(c.heard)} heard
                    </span>
                  )}
                  {c.opens > 0 && (
                    <span className="text-sage-300">
                      {" "}
                      · {fmt(c.opens)}{" "}
                      {c.opens === 1 ? "visit" : "visits"}
                    </span>
                  )}
                  </span>
                  {honored && (
                    <span className="flex max-w-full flex-wrap items-center justify-center gap-x-2">
                      {bookFinished && (
                        <span className="text-[#94c64a]">
                          ·{" "}
                          {typeof c.books === "number" && c.books > 1
                            ? `${c.books} books finished`
                            : "book finished"}
                        </span>
                      )}
                      {hundredfoldSign && !twofoldSign && (
                        <span className="text-[#e4b95c]">· hundredfold</span>
                      )}
                      {twofoldSign && (
                        <span className="text-[#e4b95c]">· the hundredfold, twice</span>
                      )}
                      {watchHonorSign && (
                        <span className="text-[#8fd8ff]">· ten videos watched</span>
                      )}
                      {knockingSign && (
                        <span className="text-[#a855f7]">· still knocking</span>
                      )}
                    </span>
                  )}
                </li>
                );
              })}
            </ul>
            {/* Subdivisions, grouped under their country — the text
                mirror of the state silhouettes on the disc (v3.1).
                Each group also names the country's remaining chapters
                honestly (v3.1.1): counted in the country's totals but
                carrying no recorded subdivision, they get their own
                quieter row — "{Country} — state not recorded" — so
                the list neither hides them nor lends them a finer
                place than was recorded. */}
            {shownSubdivisionGroups.map(([country, rows]) => {
              const countryRow = vineRows.find((c) => c.code === country);
              const unrecorded = countryRow
                ? unrecordedChapters(
                    countryRow.total,
                    shownSubdivisions,
                    country
                  )
                : 0;
              return (
                <div key={country} className="mt-6">
                  <h4 className="text-center font-display text-base text-cream-50">
                    {subdivisionGroupLabel(country)}
                  </h4>
                  <ul className="mt-3 flex flex-wrap justify-center gap-2">
                    {rows.map((s, i) => {
                      // The two-line chip, as on the country chips
                      // above: honors on their own line below the
                      // stats, in their marks' own colors.
                      const bookFinished = subHaloOn(s);
                      const hundredfoldSign = subHundredfoldOn(s);
                      const twofoldSign = subTwofoldOn(s);
                      const knockingSign = subStillKnockingOn(s);
                      const watchHonorSign = watchHonorOn(s.code);
                      const honored = bookFinished || hundredfoldSign || knockingSign || watchHonorSign;
                      return (
                      <li
                        key={s.code}
                        className={
                          honored
                            ? "flex max-w-full flex-col items-center gap-y-0.5 rounded-full border border-gold-500/25 bg-vineyard-950/60 px-3.5 py-1.5 text-sm text-cream-100"
                            : "inline-flex max-w-full items-center rounded-full border border-gold-500/25 bg-vineyard-950/60 px-3.5 py-1.5 text-sm text-cream-100"
                        }
                      >
                        <span className="flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                        {/* the row's light — breathing in step with
                            its silhouette on the map (v3.1.3);
                            aria-hidden, the text carries the meaning.
                            An OPENS-ONLY row rests as an ember:
                            steady dim dot, opens named as opens. A
                            WATCHES-ONLY row (Oct 29, 2026) rests as
                            an ember too — steady dot, no words
                            beside its name (see the country chips). */}
                        {s.total === 0 ? (
                          <span
                            aria-hidden="true"
                            className="inline-block h-2 w-2 shrink-0 rounded-full bg-gold-300"
                            style={{ opacity: emberOpacityForOpens(allTimeOpensOfSubdivision(s)) / 0.3 * 0.75 }}
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="hb-glow inline-block h-2 w-2 shrink-0 rounded-full bg-gold-300"
                            style={{ animationDelay: `${((i + 2) % 5) * 0.9}s` }}
                          />
                        )}
                        <span className="shrink-0">{s.name}</span>
                        {s.total > 0 ? (
                          <span className="text-gold-300">
                            {fmt(s.total)} {s.total === 1 ? "chapter" : "chapters"} {shownWhen}
                          </span>
                        ) : s.opens > 0 ? (
                          <span className="text-gold-300">opened {shownWhen}</span>
                        ) : null}
                        {s.heard > 0 && (
                          <span className="text-sage-300">
                            {" "}
                            · {fmt(s.read)} read · {fmt(s.heard)} heard
                          </span>
                        )}
                        {s.opens > 0 && (
                          <span className="text-sage-300">
                            {" "}
                            · {fmt(s.opens)}{" "}
                            {s.opens === 1 ? "visit" : "visits"}
                          </span>
                        )}
                        </span>
                        {honored && (
                          <span className="flex max-w-full flex-wrap items-center justify-center gap-x-2">
                            {bookFinished && (
                              <span className="text-[#94c64a]">
                                ·{" "}
                                {typeof s.books === "number" && s.books > 1
                                  ? `${s.books} books finished`
                                  : "book finished"}
                              </span>
                            )}
                            {hundredfoldSign && !twofoldSign && (
                              <span className="text-[#e4b95c]">· hundredfold</span>
                            )}
                            {twofoldSign && (
                              <span className="text-[#e4b95c]">· the hundredfold, twice</span>
                            )}
                            {watchHonorSign && (
                              <span className="text-[#8fd8ff]">· ten videos watched</span>
                            )}
                            {knockingSign && (
                              <span className="text-[#a855f7]">· still knocking</span>
                            )}
                          </span>
                        )}
                      </li>
                      );
                    })}
                    {countryRow && unrecorded > 0 && (
                      <li
                        key={`${country}-not-recorded`}
                        className="max-w-full rounded-full border border-cream-100/15 bg-vineyard-950/40 px-3.5 py-1.5 text-sm text-cream-100/75"
                      >
                        {notRecordedLabel(country, countryRow.name)}{" "}
                        <span className="text-gold-300/80">
                          {fmt(unrecorded)}{" "}
                          {unrecorded === 1 ? "chapter" : "chapters"} {shownWhen}
                        </span>
                      </li>
                    )}
                  </ul>
                </div>
              );
            })}
            <p className="mt-3 text-center text-xs text-sage-400">
              Counted as the Body reads — the country of a reader&rsquo;s
              connection only, never a name, never an address.
            </p>
          </div>
        )}

        {/* Country garland — the daily record's labeled list, naming
            every country the roll-up has gathered, so the map never
            carries the meaning alone. */}
        {snapRows.length > 0 && (
          <div className="mx-auto mt-10 max-w-3xl">
            <h3 className="text-center font-display text-xl text-cream-50">
              Neighbors near and far
            </h3>
            <ul className="mt-4 flex flex-wrap justify-center gap-2">
              {snapRows.map((c, i) => (
                <li
                  key={c.code || c.name}
                  className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-gold-500/25 bg-vineyard-950/60 px-3.5 py-1.5 text-sm text-cream-100"
                >
                  {/* the row's light — breathing in step with its
                      silhouette on the map (v3.1.3); aria-hidden,
                      the text beside it carries the meaning */}
                  <span
                    aria-hidden="true"
                    className="hb-glow inline-block h-2 w-2 shrink-0 rounded-full bg-gold-300"
                    style={{ animationDelay: `${(i % 5) * 0.9}s` }}
                  />
                  {c.name}{" "}
                  <span className="text-gold-300">{garlandPhrase(c)}</span>
                  {c.heard > 0 && (
                    <span className="text-sage-300">
                      {" "}
                      · {fmt(c.read)} read · {fmt(c.heard)} heard
                    </span>
                  )}
                </li>
              ))}
            </ul>
            {hb.countriesSource && (
              <p className="mt-3 text-center text-xs text-sage-400">
                {hb.countriesSource}
              </p>
            )}
          </div>
        )}

        {/* Recent-chapters river — only when the roll-up has real rows. */}
        {recent.length > 0 && (
          <div className="mx-auto mt-10 max-w-xl">
            <h3 className="text-center font-display text-xl text-cream-50">
              Lately on the vine
            </h3>
            <ul className="mt-4 space-y-2">
              {recent.slice(0, 8).map((r, i) => (
                <li
                  key={i}
                  className="flex items-baseline justify-between gap-4 rounded-lg border border-cream-100/10 bg-vineyard-950/60 px-4 py-2.5 text-sm"
                >
                  <span className="text-cream-100">
                    {r.book} {r.chapter}
                  </span>
                  <span className="text-sage-300">
                    {r.kind === "heard"
                      ? "heard"
                      : r.kind === "book"
                        ? "book finished"
                        : "read"}{" "}
                    · {longDate(r.date)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* The Vine Is Growing — the day-by-day record, public on
            the map's own card (Oct 21, 2026, Jason's word: "so that
            people could look if they want it… so they can feel like
            they're part of a growing family"). Rolling windows and
            a two-week bar story, with the full numbers in a table —
            the chart never carries the meaning alone. Totals only,
            as everywhere on this card. */}
        {growthDays.length > 0 && (
          <div className="mx-auto mt-12 max-w-3xl">
            <h3 className="text-center font-display text-xl text-cream-50">
              The Vine Is Growing
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-center text-sm text-cream-100/85">
              Day by day, the family gathers. Every number below is a
              day of neighbors opening the Word somewhere — counted in
              totals only, the way a shepherd counts the flock at the
              gate.
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  label: "Last 7 days",
                  value: growthLast7,
                  sub: "chapters read & heard",
                },
                {
                  label: "The 7 days before",
                  value: growthPrev7,
                  sub: "the week that was",
                },
                {
                  label: "Last 30 days",
                  value: growthLast30,
                  sub: "a month of gathering",
                },
                {
                  label: "Places lit",
                  value: growthPlaces,
                  sub: "countries & states on the map",
                },
              ].map((w) => (
                <li
                  key={w.label}
                  className="rounded-xl border border-cream-100/10 bg-vineyard-950/60 px-4 py-4 text-center"
                >
                  <p className="font-display text-2xl text-gold-300">
                    {fmt(w.value)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-cream-50">
                    {w.label}
                  </p>
                  <p className="mt-0.5 text-xs text-sage-300">{w.sub}</p>
                </li>
              ))}
            </ul>
            <figure className="mt-8">
              <div
                ref={chartScrollRef}
                className="overflow-x-auto pb-2"
              >
                <div
                  role="img"
                  aria-label={growthLabel}
                  className="flex w-max min-w-full items-end gap-1.5 sm:gap-2"
                >
                  {growthChart.map((d) => (
                    <div
                      key={d.date}
                      aria-hidden="true"
                      className="flex min-w-11 flex-1 flex-col items-center gap-1.5"
                      title={`${longDate(d.date)} — ${fmt(d.total)} ${d.total === 1 ? "chapter" : "chapters"}`}
                    >
                      <span className="min-h-4 text-[11px] font-semibold text-gold-300">
                        {d.total > 0 ? fmt(d.total) : ""}
                      </span>
                      <div className="flex h-28 w-full items-end border-b border-cream-100/15">
                        <div
                          className="w-full rounded-t bg-gold-400/80"
                          style={{
                            height: `${d.total > 0 ? Math.max(4, (d.total / growthMax) * 100) : 0}%`,
                          }}
                        />
                      </div>
                      <span className="text-center text-[10px] leading-tight text-sage-300">
                        {weekdayOf(d.date)}
                        <br />
                        {dayOfMonth(d.date)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <figcaption className="mt-3 text-center text-sm text-sage-300">
                Each bar is a day — chapters read and heard over the
                last two weeks. On a small screen, swipe the chart
                sideways to see every day.
              </figcaption>
            </figure>
            <details className="mt-6">
              <summary className="cursor-pointer text-center text-sm font-semibold text-gold-300">
                See the day-by-day numbers
              </summary>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">
                    Chapters read and heard, day by day, with the
                    places that lit each day
                  </caption>
                  <thead>
                    <tr className="border-b border-cream-100/15 text-sage-300">
                      <th scope="col" className="py-2 pr-3 font-semibold">Day</th>
                      <th scope="col" className="py-2 pr-3 font-semibold">Read</th>
                      <th scope="col" className="py-2 pr-3 font-semibold">Heard</th>
                      <th scope="col" className="py-2 font-semibold">Places that lit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {growthDays.map((d) => (
                      <tr
                        key={d.date}
                        className="border-b border-cream-100/5 text-cream-100"
                      >
                        <th scope="row" className="py-2 pr-3 font-normal">
                          {weekdayOf(d.date)}, {longDate(d.date)}
                        </th>
                        <td className="py-2 pr-3">{fmt(d.chaptersRead)}</td>
                        <td className="py-2 pr-3">{fmt(d.chaptersHeard)}</td>
                        <td className="py-2">
                          {d.places.length > 0
                            ? d.places.join(", ")
                            : d.total > 0
                              ? "place not recorded"
                              : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        )}

        {fixture ? (
          <p className="mx-auto mt-10 max-w-xl text-center text-xs leading-relaxed text-sage-400">
            Test view — this section is drawn by the same code as the
            live homepage, fed one make-believe chapter for the place
            picked above. Nothing here is counted, stored, or sent
            anywhere; the live counters were never read or written.
          </p>
        ) : liveActive ? (
          <p className="mx-auto mt-10 max-w-xl text-center text-xs leading-relaxed text-sage-400">
            Counted as the Body reads since {longDate(hb.since)} — this page
            listens again about every minute
            {live?.asOf ? `, and the latest beat landed ${asOfWords(live.asOf)}` : ""}.
            Opening a chapter, listening, or finishing a book adds one
            anonymous beat — totals only, never names, never a leaderboard.
            Across this library live {library.books} books and{" "}
            {fmt(library.audioChapters)} chapters read aloud — every one of
            them free. The daily record is kept in full, gathered gently
            each morning.
          </p>
        ) : (
          <p className="mx-auto mt-10 max-w-xl text-center text-xs leading-relaxed text-sage-400">
            Counted with diligence since {longDate(hb.since)} · gathered gently
            and refreshed daily, through {longDate(hb.updatedThrough)}. Opening
            a chapter, listening, or finishing a book adds one anonymous beat —
            totals only, never names, never a leaderboard. Across this library
            live {library.books} books and {fmt(library.audioChapters)} chapters
            read aloud — every one of them free.
          </p>
        )}
      </div>
    </section>
  );
}
