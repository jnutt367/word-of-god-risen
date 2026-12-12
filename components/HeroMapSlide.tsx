"use client";

import { useEffect, useState } from "react";
import worldMap from "@/lib/world-map.json";
import { SeaVideo } from "@/components/SeaDisc";
import { SEA_STILL, SEA_VIDEO } from "@/lib/sea-assets";
import {
  EMBER_FILL_OPACITY,
  EMBER_STROKE_MAX_OPACITY,
  HUNDREDFOLD_RING,
  KINDLING_FILL,
  KINDLING_FILL_OPACITY,
  KINDLING_RIM,
  STILL_KNOCKING_DEEP_GLOW,
  STILL_KNOCKING_GLOW,
  WATCH_HONOR_BLUE,
  WORLD_GLOW_STOPS,
  bookHaloOn,
  countryBookHaloOn,
  countryHundredfoldOn,
  countryStillKnockingDeepOn,
  countryStillKnockingOn,
  countryTwofoldOn,
  emberOpacityForOpens,
  emberStrokeForOpens,
  hundredfold,
  kindled,
  lightModeForCountry,
  stillKnocking,
  twofold,
  watchHonorPlaces,
  worldGlowOn,
} from "@/lib/heartbeat-display";

/**
 * The live Earth map slide (Jason, Oct 31, 2026, 05:26–05:27 EDT —
 * "a polished version of the map that actually shows updates… but
 * looks a different kind of style"; clarified in his own words as
 * "almost Pixar-ish"). The tenth and last slide of the hero cycle.
 *
 * It is NOT a picture of the map. It is the map itself, drawn a
 * second time in a painterly dress: the same flat Earth-map disc
 * (Jason's term — never "globe"), the same vendored geography
 * (lib/world-map.json), the same live rows, and every mark decided
 * by the same pure functions in lib/heartbeat-display.ts that the
 * full map section below renders from — so this slide can never
 * disagree with the real map. What differs is only the tailoring:
 * a dawn-sea ground warmed toward the hero stills' family, softer
 * and wider glow passes, and NONE of the dashboard furniture —
 * no legend, no chips, no labels, no numbers. The full honest map
 * with its legend keeps its own section, untouched.
 *
 * THE DATA (honesty laws, absolute): HeroCycle fetches
 * GET /api/heartbeat once on mount — the same endpoint, the same
 * no-store fetch, the same validation BodyHeartbeat's loader uses
 * — and hands the payload here only when it is the LIVE record
 * (data.live === true). If the fetch failed or the payload was
 * not the live record, HeroCycle never renders this component
 * at all — the cycle simply runs its nine image slides. No
 * invented lights, no cached yesterday dressed as anything.
 *
 * THE BEST DAY (Jason, Oct 31, 2026, 12:14 EDT — "we want the
 * map to show its best day's colors"): this slide is the map's
 * portrait, not its instrument, so it renders the fullest day
 * on record — the day whose country rows carry the most
 * chapters read or heard — chosen from the same live payload
 * (today's rows are a candidate like any other; a day takes
 * the portrait only by outshining every day before it, so the
 * choice keeps itself as the record grows).
 *
 * THE BEST FIVE DAYS (Jason, Nov 2, 2026 — "make the map cycle
 * through its best five days on the hero"): while this slide
 * holds the hero's turn, the portrait no longer stands on the
 * single fullest day — it walks the five best days on
 * record, strongest first, each holding a few seconds with a
 * slow crossfade, and each NAMED as it stands: its real date
 * in long form and its real chapter count, small at the
 * slide's foot, in the hero's own type. "Best" was first the
 * best day's own measure (the fullest chapter count); Jason
 * re-ruled it the same evening (Nov 2, 2026, ~16:57 EST):
 * the best days are THE ONES WITH THE MOST LEGEND MARKS LIT
 * UP — a day is graded by how many of the map's marks
 * (gold, ember, ivory, the hundredfold ring, still knocking,
 * kindling, the blue watch trace — seven when the measure was
 * crowned; the watch honor's blue play mark made eight on
 * Nov 4, 2026) stood lit anywhere on its
 * own map, each decided by the same predicates that light
 * them, read off that day's own rows; ties settle by the
 * day's chapters, then by the candidates' standing order.
 * Days wearing no mark never stand, and fewer than five
 * stand when fewer qualify; with fewer than two qualifying
 * days the slide is exactly what it was — the single best
 * day, unnamed and still. The day-walk inherits the hero
 * cycle's own laws: it pauses while the page is hidden,
 * rests for good when the visitor takes one of the hero's
 * doors, never runs for a visitor who prefers reduced
 * motion, and begins again from the best day each time the
 * map's turn comes round. The rows render
 * exactly as the API returned them for that day, and every
 * decision is the real map's own: a past day is graded exactly
 * as the map section grades it while day browsing — its own
 * lights, kindling, hundredfold rings and still-knocking
 * glows on its own counts, and NO ivory book ring, because
 * the ring is a one-day sign that belongs to today alone
 * (BodyHeartbeat's haloDate law). The full honest map below,
 * live for today with its legend and its sentence, is
 * untouched — the record tells each day as it is; the
 * portrait shows the Vine at its fullest.
 *
 * THE MARKS, in the real map's own layer order: the unsaid deep
 * purple tier first (rendered, never written — no title, no text,
 * exactly as Jason ruled it), still-knocking glows under the
 * lights (a subdivision's within its own borders, its readable
 * sign the purple frame above the lights), ember and opens-only
 * places at their graduated faintness with kindling's warm red,
 * full golden lights breathing on the family's own .hb-glow (the
 * global class already rests under prefers-reduced-motion), the
 * hearts, the blue video-watch inner traces, the hundredfold gold
 * rings, the vine-green book-finished rings, and (Nov 4, 2026)
 * the watch honor's blue play badges last, over all. The
 * small opacity curves and radii below are copied verbatim from
 * BodyHeartbeat's render treatment so the two surfaces grade a
 * light the same way; every DECISION — which place wears what —
 * comes from lib/heartbeat-display.ts alone.
 *
 * The breathing is the map's own and nothing more: the hero cycle
 * never even reaches this slide for a visitor who prefers reduced
 * motion (the tomb stands still instead), and while the slide is
 * up it fades on the cycle's own rhythm — and, since Nov 2, 2026,
 * through its best five days on the day-walk's own slower one.
 */

export interface HeroMapCountRow {
  code: string;
  read?: number;
  heard?: number;
  total?: number;
  opens?: number;
  watches?: number;
  /** Whole books finished in this place in the row's own day
   *  — the count the real map's honor chips read (Oct 31,
   *  2026). Distinct from `bookFinishedOn`, which is the
   *  place's LAST finish in the whole record. */
  books?: number;
  bookFinishedOn?: string | null;
}

export interface HeroMapSubdivisionRow extends HeroMapCountRow {
  country: string;
  region?: string;
  name?: string;
}

export interface HeroMapDay {
  date: string;
  countries?: HeroMapCountRow[];
  subdivisions?: HeroMapSubdivisionRow[];
}

/** The slice of the GET /api/heartbeat payload this slide reads —
 *  the same LiveData shape BodyHeartbeat consumes, narrowed to
 *  what the disc needs. */
export interface HeroMapPayload {
  live: boolean;
  totals?: { chaptersRead?: number };
  today: { date: string };
  countries: HeroMapCountRow[];
  subdivisions?: HeroMapSubdivisionRow[];
  history?: HeroMapDay[];
}

/** One day of the best-five pass (Nov 2, 2026): the day's own
 *  rows exactly as the payload carries them, with their chapter
 *  total and their legend-mark count — the measure Jason's
 *  re-ruling grades the pass by. */
export interface HeroMapRankedDay {
  date: string;
  total: number;
  marks: number;
  countries: HeroMapCountRow[];
  subdivisions: HeroMapSubdivisionRow[];
}

/** How long each day of the pass stands while the map holds
 *  the hero's turn — the crossfade between days runs 1.2s of
 *  it. HeroCycle holds the map turn for one full pass (this
 *  times the number of ranked days) before walking on. */
export const HERO_MAP_DAY_MS = 4500;

/** The best day's own measure: a day's chapters read or heard,
 *  summed across its country rows. */
function chaptersOfRows(rows?: HeroMapCountRow[]): number {
  return (rows ?? []).reduce(
    (sum, c) => sum + (c.total ?? (c.read ?? 0) + (c.heard ?? 0)),
    0
  );
}

/** How many of the map's eight legend marks stood lit
 *  anywhere on one day's own map (Jason's measure, Nov 2,
 *  2026; the eighth mark — the watch honor — joined
 *  Nov 4, 2026) — each type counted once, lit by any place, and each
 *  decided by the same predicates that light the marks on the
 *  real map, read off the day's own rows normalized the way
 *  the day layer normalizes them:
 *  gold (the Word read or heard — a place's chapters), ember
 *  (the app opened — a place's visits), ivory (a book
 *  finished that day — the day's own `books` count the rows
 *  carry, never `bookFinishedOn`, which is the place's last
 *  finish in the whole record and cannot grade a single
 *  day), the hundredfold ring (a hundred chapters in a
 *  place, the country's ring encompassing its subdivisions'
 *  as countryHundredfoldOn rules), still knocking (a
 *  subdivision's own hundred visits), kindling (seventy-five
 *  visits and no chapters), the blue watch trace (a
 *  video watched), and the watch honor (ten or more videos
 *  watched in one place in the day — watchHonorPlaces, the
 *  scroll's most-specific-place discipline). */
function legendMarksOf(
  countries?: HeroMapCountRow[],
  subdivisions?: HeroMapSubdivisionRow[]
): number {
  const cs = (countries ?? []).map((c) => ({
    code: (c.code || "").toUpperCase(),
    total: c.total ?? (c.read ?? 0) + (c.heard ?? 0),
    opens: c.opens ?? 0,
    watches: c.watches ?? 0,
    books: c.books ?? 0,
  }));
  const ss = (subdivisions ?? []).map((s) => ({
    code: (s.code || "").toUpperCase(),
    country: (
      s.country ||
      (s.code || "").split("-")[0] ||
      ""
    ).toUpperCase(),
    total: s.total ?? (s.read ?? 0) + (s.heard ?? 0),
    opens: s.opens ?? 0,
    watches: s.watches ?? 0,
    books: s.books ?? 0,
  }));
  const rows = [...cs, ...ss];
  let marks = 0;
  if (rows.some((r) => r.total > 0)) marks += 1; // gold
  if (rows.some((r) => r.opens > 0)) marks += 1; // ember
  if (rows.some((r) => r.books > 0)) marks += 1; // ivory
  if (
    ss.some((s) => hundredfold(s)) ||
    cs.some((c) => countryHundredfoldOn(c, ss))
  )
    marks += 1; // hundredfold
  if (ss.some((s) => stillKnocking(s))) marks += 1; // still knocking
  if (rows.some((r) => kindled(r))) marks += 1; // kindling
  if (rows.some((r) => r.watches > 0)) marks += 1; // blue
  if (watchHonorPlaces(cs, ss).length > 0) marks += 1; // watch honor
  return marks;
}

/** The five best days on record, strongest first (Nov 2,
 *  2026; the measure re-ruled by Jason the same evening):
 *  graded by their legend-mark count, ties settled by their
 *  chapter totals, then by the candidates' standing order —
 *  today's rows first, then the history days as the payload
 *  carries them — and the sort is stable, so a full tie keeps
 *  the earlier candidate ahead, exactly as the single best
 *  day was always chosen (a day took the portrait only by
 *  strictly outshining). Days wearing no mark never stand;
 *  fewer than five stand when fewer qualify. */
export function rankedHeroMapDays(
  data: HeroMapPayload
): HeroMapRankedDay[] {
  const candidates: HeroMapRankedDay[] = [
    {
      date: data.today.date,
      total: chaptersOfRows(data.countries),
      marks: legendMarksOf(data.countries, data.subdivisions),
      countries: data.countries ?? [],
      subdivisions: data.subdivisions ?? [],
    },
  ];
  for (const day of data.history ?? []) {
    if (!day.date || day.date === data.today.date) continue;
    candidates.push({
      date: day.date,
      total: chaptersOfRows(day.countries),
      marks: legendMarksOf(day.countries, day.subdivisions),
      countries: day.countries ?? [],
      subdivisions: day.subdivisions ?? [],
    });
  }
  return candidates
    .filter((d) => d.marks > 0)
    .sort((a, b) => b.marks - a.marks || b.total - a.total)
    .slice(0, 5);
}

/** A payload date ("2026-10-30") in long form ("October 30,
 *  2026"), built from its own parts so no timezone can walk
 *  it a day either way. An unparseable date stands as itself. */
function longDateOf(iso: string): string {
  const [y, m, d] = iso.split("-").map((n) => parseInt(n, 10));
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

interface WorldCountry {
  name: string;
  path: string;
  cx: number;
  cy: number;
}

const world = worldMap as {
  viewBox: string;
  land: string;
  countries: Record<string, WorldCountry>;
  extraCentroids?: Record<string, { name: string; cx: number; cy: number }>;
  subdivisions?: Record<string, WorldCountry>;
};
/** THE LIFTED HEADS — RETIRED (Dec 1, 2026, Jason's settled
 *  ruling, the same day the lift was built and twice
 *  re-scoped): for one day a lit place's heart could float
 *  up over the nearest ocean on a thin stem — first every
 *  place's head, then each day's answered places' alone.
 *  Jason ruled the whole family down: the lifted marks
 *  covered the map. The portrait now follows the real map
 *  exactly, as it did before the lift: every head rests at
 *  its true point, and an answered day's testimony stands
 *  in words at the slide's head (see the answered line in
 *  HeroMapDayLayer), never in marks over the land. */
/** The empty answered set, for a day no prayer was answered on. */
const NO_ANSWERED_CODES: ReadonlySet<string> = new Set();


/* The render treatment — copied verbatim from BodyHeartbeat.tsx
 * (its silhouette warmth, glow and radius curves, and the map
 * group scale), so a light reads at the same strength here as on
 * the real map. Presentation only: the decisions are imported. */
function lightRadius(total: number): number {
  return Math.min(13, 4.5 + 2.6 * Math.log10(1 + total));
}
function silhouetteFill(total: number): number {
  return Math.min(0.62, 0.3 + 0.11 * Math.log10(1 + total));
}
function silhouetteGlow(total: number): number {
  return Math.min(0.3, 0.14 + 0.055 * Math.log10(1 + total));
}
function subdivisionFill(total: number): number {
  return Math.min(0.55, 0.26 + 0.12 * Math.log10(1 + total));
}
function subdivisionGlow(total: number): number {
  return Math.min(0.26, 0.12 + 0.05 * Math.log10(1 + total));
}
/* Nov 1, 2026 (the second size pass): the section map's
 * scale stepped to 1.09 in its presence pass — the farthest
 * land reach (r≈456) landing on the disc face itself (r=497),
 * the most growth the disc's own frame holds. The slide's
 * disc is the same frame, so it takes the same step here for
 * parity: a light must read at the same size in the hero as
 * on the real map below. Beyond this, the slide's cycle frame
 * (a full-bleed slide, meet-fitted) gives no honest layout
 * room, and none is forced. */
const MAP_SCALE = 1.09;

interface PlaceRow {
  code: string;
  total: number;
  opens: number;
  watches: number;
  bookFinishedOn: string | null;
}

interface CountryDisplay extends PlaceRow {
  geo: WorldCountry | null;
  centroid: { cx: number; cy: number } | null;
}

interface SubdivisionDisplay extends PlaceRow {
  country: string;
  geo: WorldCountry | null;
}

/** The video-watch inner trace (Jason's design, Oct 29, 2026) —
 *  BodyHeartbeat's WatchTraceMark, drawn the same way: a pale
 *  screen-blue stroke clipped inside the place's own border, or a
 *  ring around a centroid light. Voiceless here — the hero slide
 *  carries no titles; the real map below names every mark. */
function WatchTraceMark({
  idKey,
  d,
  cx,
  cy,
  fallbackR,
}: {
  idKey: string;
  d?: string;
  cx?: number;
  cy?: number;
  fallbackR?: number;
}) {
  if (!d) {
    if (cx === undefined || cy === undefined) return null;
    return (
      <circle
        cx={cx}
        cy={cy}
        r={fallbackR ?? 10}
        fill="none"
        stroke="#8fd8ff"
        strokeWidth="1.6"
        strokeOpacity="0.95"
      />
    );
  }
  const clipId = `hero-watchtrace-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
  return (
    <g>
      <clipPath id={clipId}>
        <path d={d} />
      </clipPath>
      {/* the depth seam, as on the real map (Nov 1, 2026,
          the lighter-sea pass — see BodyHeartbeat's
          WatchTraceMark note): a soft deep-ocean seam
          beneath the pale trace, the mark itself untouched */}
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

/** The watch honor badge (Nov 4, 2026) — BodyHeartbeat's
 *  WatchHonorMark, drawn the same way: a small blue disc
 *  (the video trace's #8fd8ff, Jason's same-night re-ruling
 *  from the gold it shipped in) bearing a dark play
 *  triangle, pinned at the shoulder of a place's heart,
 *  for a place whose day brought ten or more video watches
 *  (the decision is watchHonorPlaces() in
 *  lib/heartbeat-display.ts). Voiceless here, like every
 *  hero mark — the real map below names it. */
function WatchHonorMark({ cx, cy }: { cx: number; cy: number }) {
  const bx = cx + 8.5;
  const by = cy - 8.5;
  return (
    <g>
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

/** The hundredfold gold ring (Oct 30, 2026) — BodyHeartbeat's
 *  HundredfoldRingMark: outside the silhouette by even-odd clip,
 *  or a circle beyond a centroid light's ivory ring. */
function HundredfoldRingMark({
  idKey,
  d,
  cx,
  cy,
  r,
}: {
  idKey: string;
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
}) {
  if (!d) {
    if (cx === undefined || cy === undefined || r === undefined) return null;
    return (
      <g>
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
  const clipId = `hero-hundredfold-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
  return (
    <g>
      <clipPath id={clipId}>
        <path d={`M-200 -200 H1200 V1200 H-200 Z ${d}`} clipRule="evenodd" />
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

/** The twofold ring (Dec 1, 2026) — BodyHeartbeat's
 *  TwofoldRingMark: a second gold ring outside the
 *  hundredfold's, with the little "200" seated on it at
 *  its top, the line running through the digits.
 *  Voiceless here, like every hero mark — the real map
 *  below names it. */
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

function TwofoldRingMark({
  idKey,
  d,
  cx,
  cy,
  r,
}: {
  idKey: string;
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
}) {
  if (!d) {
    if (cx === undefined || cy === undefined || r === undefined) return null;
    return (
      <g>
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
        <text
          x={cx}
          y={cy - r}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#ffe1a1"
          stroke="#0a1f14"
          strokeWidth={24 * 0.13}
          strokeOpacity="0.38"
          paintOrder="stroke"
          style={{
            fontSize: 24,
            fontWeight: 700,
            fontFamily: "inherit",
            letterSpacing: "0.02em",
          }}
        >
          200
        </text>
      </g>
    );
  }
  const clipId = `hero-twofold-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
  const seat = pathTopSeat(d);
  const numeralSize = seat ? Math.min(24, (seat.width - 6) * 0.32) : 0;
  return (
    <g>
      <clipPath id={clipId}>
        <path d={`M-200 -200 H1200 V1200 H-200 Z ${d}`} clipRule="evenodd" />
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
        <text
          x={seat.x}
          y={seat.y - 4}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#ffe1a1"
          stroke="#0a1f14"
          strokeWidth={numeralSize * 0.13}
          strokeOpacity="0.38"
          paintOrder="stroke"
          style={{
            fontSize: numeralSize,
            fontWeight: 700,
            fontFamily: "inherit",
            letterSpacing: "0.02em",
          }}
        >
          200
        </text>
      ) : null}
    </g>
  );
}

/** The still-knocking purple glow (Oct 30, 2026) —
 *  BodyHeartbeat's StillKnockingGlowMark: a soft bloom for
 *  countries, an unblurred within-borders fill for subdivisions. */
function StillKnockingGlowMark({
  d,
  cx,
  cy,
  r,
  withinBorders,
  filterId,
}: {
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
  withinBorders?: boolean;
  filterId: string;
}) {
  if (!d) {
    if (cx === undefined || cy === undefined || r === undefined) return null;
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill={STILL_KNOCKING_GLOW} fillOpacity="0.18" />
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
    return (
      <path d={d} fill={STILL_KNOCKING_GLOW} fillRule="evenodd" fillOpacity="0.85" />
    );
  }
  return (
    <g>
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

/** The still-knocking inner frame (Oct 30, 2026, the fourth
 *  drawing, phone-first) — BodyHeartbeat's StillKnockingTraceMark:
 *  a graded purple frame just inside a subdivision's border,
 *  above its lights, sharing no ground with the blue watch trace
 *  or the rings outside. */
function StillKnockingTraceMark({ idKey, d }: { idKey: string; d: string }) {
  const clipId = `hero-knocking-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
  const maskId = `hero-knockingmask-${idKey.replace(/[^A-Za-z0-9-]/g, "")}`;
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

/** The unsaid deep tier (Oct 30, 2026) — the still-knocking
 *  construction in the deeper purple, for a divided country at
 *  two hundred summed visits (a thousand when first ruled;
 *  re-ruled Nov 4, 2026). Deliberately voiceless, here as
 *  there: rendered, never written. THE OUTSIDE SEAT (Nov 4,
 *  2026): the construction stands clipped to the country's
 *  outside, exactly as on the real map — an outer halo
 *  hugging the outline at full strength, with a dimmer
 *  fill lit within (0.22 against the halo's 0.55; Jason's
 *  refinement, later the same night — outside bright,
 *  inside lit but dimmer); the centroid form rings a dim
 *  filled circle (0.2). */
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

/** The whole-earth glow's rim (Nov 4, 2026) — the covenant
 *  bow on the portrait's rim, built exactly as the real
 *  map's (see WorldGlowRimMark in BodyHeartbeat.tsx): the
 *  six muted WORLD_GLOW_STOPS as two blurred passes around
 *  r=490, each band a sixth of the circle, the spectrum
 *  from the top running clockwise, the blur blending the
 *  bands into one quiet bow. Voiceless, here as there. */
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

export default function HeroMapSlide({
  data,
  active = false,
  resting = false,
}: {
  data: HeroMapPayload;
  /** True while the map holds the hero's turn (HeroCycle). */
  active?: boolean;
  /** True once the hero cycle has rested for good on a
   *  visitor's interaction — the day-walk rests with it. */
  resting?: boolean;
}) {
  const todayDate = data.today.date;

  // All-time opens per place — the sum of a place's opens across
  // every day in the payload's history (today included), exactly
  // the real map's derivation; it grades the ember treatment and
  // nothing else. Without a history, a row's own opens stand.
  // (Computed once here and handed to each day's layer: it is a
  // property of the whole record, not of any one day.)
  const lifetimeOpensByCountry = new Map<string, number>();
  const lifetimeOpensBySubdivision = new Map<string, number>();
  if (data.history) {
    for (const d of data.history) {
      for (const c of d.countries ?? []) {
        const code = (c.code || "").toUpperCase();
        if (code)
          lifetimeOpensByCountry.set(
            code,
            (lifetimeOpensByCountry.get(code) ?? 0) + (c.opens ?? 0)
          );
      }
      for (const s of d.subdivisions ?? []) {
        const code = (s.code || "").toUpperCase();
        if (code)
          lifetimeOpensBySubdivision.set(
            code,
            (lifetimeOpensBySubdivision.get(code) ?? 0) + (s.opens ?? 0)
          );
      }
    }
  }

  // THE ANSWERED DAYS (Dec 1, 2026, later): for each day in
  // the record, the places that day's portrait names in its
  // answered line at the slide's head — the map's own
  // answered rule, read off the whole record exactly as
  // BodyHeartbeat decides it for today: a place records its
  // FIRST chapters that day, having OPENED on an earlier day
  // (the prayer stood before the answer came). The two chosen
  // places — the Philippines and Sudan — keep their own law
  // from the real map: their prayer stood by Jason's choosing,
  // not by an open, so their first chapter day is their
  // answered day with no open required. The record is walked
  // in ascending order so "before that day" is exact; today's
  // rows are the payload's own, as rankedHeroMapDays takes
  // them, and a history row dated today never double-counts.
  // (The set first served the lift's re-scope — the answered
  // places' heads alone went into the ocean — until Jason
  // retired the lift the same day and the testimony moved
  // into these words.)
  const answeredByDate = new Map<string, Set<string>>();
  {
    const chaptersOfRow = (r: {
      read?: number;
      heard?: number;
      total?: number;
    }): number => (r.read ?? 0) + (r.heard ?? 0) || (r.total ?? 0);
    const recordDays: HeroMapDay[] = [
      ...(data.history ?? []).filter(
        (d) => d.date && d.date !== todayDate
      ),
      {
        date: todayDate,
        countries: data.countries ?? [],
        subdivisions: data.subdivisions ?? [],
      },
    ].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    const chaptersSeen = new Set<string>();
    const opensSeen = new Set<string>();
    for (const d of recordDays) {
      const set = new Set<string>();
      for (const r of d.countries ?? []) {
        const code = (r.code || "").toUpperCase();
        if (!code || chaptersOfRow(r) <= 0) continue;
        if (chaptersSeen.has(code)) continue;
        if (code === "PH" || code === "SD" || opensSeen.has(code))
          set.add(code);
      }
      for (const r of d.subdivisions ?? []) {
        const code = (r.code || "").toUpperCase();
        if (!code || chaptersOfRow(r) <= 0) continue;
        if (chaptersSeen.has(code)) continue;
        if (opensSeen.has(code)) set.add(code);
      }
      if (set.size) answeredByDate.set(d.date, set);
      for (const r of d.countries ?? []) {
        const code = (r.code || "").toUpperCase();
        if (!code) continue;
        if (chaptersOfRow(r) > 0) chaptersSeen.add(code);
        if ((r.opens ?? 0) > 0) opensSeen.add(code);
      }
      for (const r of d.subdivisions ?? []) {
        const code = (r.code || "").toUpperCase();
        if (!code) continue;
        if (chaptersOfRow(r) > 0) chaptersSeen.add(code);
        if ((r.opens ?? 0) > 0) opensSeen.add(code);
      }
    }
  }

  // THE BEST FIVE DAYS (Jason, Nov 2, 2026): the days this slide
  // walks, strongest first — most legend marks lit, the measure
  // of Jason's re-ruling. When no day on record wears a single
  // mark yet, the portrait falls back to today's rows exactly
  // as the single-best-day slide always showed them; when fewer
  // than two days qualify there is no walk and no caption — the
  // single best day stands, as before.
  const ranked = rankedHeroMapDays(data);
  const days: HeroMapRankedDay[] =
    ranked.length > 0
      ? ranked
      : [
          {
            date: todayDate,
            total: chaptersOfRows(data.countries),
            marks: legendMarksOf(data.countries, data.subdivisions),
            countries: data.countries ?? [],
            subdivisions: data.subdivisions ?? [],
          },
        ];
  const multiDay = days.length >= 2;

  // The day-walk itself. It runs only while the map holds the
  // hero's turn, the cycle has not rested, and the visitor has
  // not asked for reduced motion; it pauses while the page is
  // hidden, on the cycle's own law. Whenever it is not running
  // the portrait stands on the best day — so each new turn of
  // the map begins the pass again from the strongest day.
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [dayIndex, setDayIndex] = useState(0);
  const dayCycleOn = multiDay && active && !resting && !reducedMotion;
  useEffect(() => {
    if (!dayCycleOn) {
      setDayIndex(0);
      return;
    }
    let timer: number | undefined;
    const start = () => {
      stopTimer();
      timer = window.setInterval(() => {
        setDayIndex((i) => (i + 1) % days.length);
      }, HERO_MAP_DAY_MS);
    };
    const stopTimer = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
    };
    const onVisibility = () => {
      if (document.hidden) stopTimer();
      else start();
    };
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopTimer();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [dayCycleOn, days.length]);
  const shownIndex = dayCycleOn ? dayIndex : 0;

  return (
    <div className="absolute inset-0">
      {days.map((day, i) => (
        <HeroMapDayLayer
          key={day.date}
          day={day}
          haloDate={day.date === todayDate ? todayDate : null}
          answeredCodes={answeredByDate.get(day.date) ?? NO_ANSWERED_CODES}
          lifetimeOpensByCountry={lifetimeOpensByCountry}
          lifetimeOpensBySubdivision={lifetimeOpensBySubdivision}
          caption={multiDay}
          shown={i === shownIndex}
        />
      ))}
    </div>
  );
}

/** THE ANSWERED SUNBURST GLYPH (Dec 1, 2026) — the emblem at
 *  the left of the answered line at the slide's head, drawn
 *  in the same grammar as the real map's (twelve short rays,
 *  the gold-white ring in its double stroke, a bright core),
 *  at the size of the line it introduces. One mark total,
 *  above the portrait's disc, never over land. Decorative:
 *  the line of text beside it carries the whole meaning. */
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
      width="22"
      height="22"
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

/** One day's portrait — the slide as it always was, drawn for a
 *  single day's rows: the same normalization, the same imported
 *  decisions, the same marks in the same order. Layers stack and
 *  crossfade on opacity; only the shown one stands at full
 *  strength. The ivory book ring belongs to today alone
 *  (BodyHeartbeat's haloDate law): on a past day's portrait it
 *  is not worn, exactly as the real map wears none while
 *  browsing that day — the caller passes haloDate accordingly. */
function HeroMapDayLayer({
  day,
  haloDate,
  answeredCodes,
  lifetimeOpensByCountry,
  lifetimeOpensBySubdivision,
  caption,
  shown,
}: {
  day: HeroMapRankedDay;
  haloDate: string | null;
  answeredCodes: ReadonlySet<string>;
  lifetimeOpensByCountry: Map<string, number>;
  lifetimeOpensBySubdivision: Map<string, number>;
  caption: boolean;
  shown: boolean;
}) {
  const shownCountries = day.countries;
  const shownSubdivisions = day.subdivisions;

  // The shown day's rows, normalized the way BodyHeartbeat
  // normalizes them: a place stands on ANY activity — chapters,
  // opens alone (an ember), or watches alone (its blue trace) —
  // sorted with the fullest lights first.
  const countries: CountryDisplay[] = shownCountries
    .map((c) => {
      const code = (c.code || "").toUpperCase();
      const geo = world.countries[code] ?? null;
      const extra = geo ? null : world.extraCentroids?.[code] ?? null;
      return {
        code,
        total: c.total ?? (c.read ?? 0) + (c.heard ?? 0),
        opens: c.opens ?? 0,
        watches: c.watches ?? 0,
        bookFinishedOn: c.bookFinishedOn ?? null,
        geo,
        centroid: geo
          ? { cx: geo.cx, cy: geo.cy }
          : extra
            ? { cx: extra.cx, cy: extra.cy }
            : null,
      };
    })
    .filter(
      (c) => c.code && (c.total > 0 || c.opens > 0 || c.watches > 0) && (c.geo || c.centroid)
    )
    .sort((a, b) => b.total - a.total || b.opens - a.opens || b.watches - a.watches);

  const subdivisions: SubdivisionDisplay[] = shownSubdivisions
    .map((s) => {
      const code = (s.code || "").toUpperCase();
      return {
        code,
        total: s.total ?? (s.read ?? 0) + (s.heard ?? 0),
        opens: s.opens ?? 0,
        watches: s.watches ?? 0,
        bookFinishedOn: s.bookFinishedOn ?? null,
        country: (s.country || code.split("-")[0] || "").toUpperCase(),
        geo: world.subdivisions?.[code] ?? null,
      };
    })
    .filter((s) => s.code && (s.total > 0 || s.opens > 0 || s.watches > 0))
    .sort((a, b) => b.total - a.total || b.opens - a.opens || b.watches - a.watches);

  // All-time opens per place — derived once by the caller from
  // the whole record (see the parent component) and read here
  // through these two, exactly as the single-day slide read them.
  const allTimeOpensOf = (c: PlaceRow): number =>
    Math.max(c.opens, lifetimeOpensByCountry.get(c.code) ?? 0);
  const allTimeOpensOfSubdivision = (s: PlaceRow): number =>
    Math.max(s.opens, lifetimeOpensBySubdivision.get(s.code) ?? 0);

  // THE ANSWERED LINE'S NAMES (Dec 1, 2026): this day's
  // answered set — the caller's codes, decided by the map's
  // own answered rule for this day — turned into the names
  // the line at the slide's head speaks, in the set's own
  // order. The names are the vendored geography's (the
  // portrait's rows carry no names of their own); a code
  // the geography cannot name speaks its code rather than
  // staying silent. When the set is empty, no line stands.
  const answeredNames: string[] = [];
  for (const code of answeredCodes) {
    answeredNames.push(
      world.countries[code]?.name ??
        world.extraCentroids?.[code]?.name ??
        world.subdivisions?.[code]?.name ??
        code
    );
  }

  // The decisions — every one an imported pure function, read off
  // today's rows, in BodyHeartbeat's own arrangement (v3.1.1:
  // finest geography wins the light; a place with no chapters
  // wears the ember treatment whatever its activity).
  const modeOf = (code: string) => lightModeForCountry(subdivisions, code);
  const tierOf = (c: PlaceRow): "full" | "ember" | "open" =>
    c.total === 0 ? "open" : modeOf(c.code);
  const subHaloOn = (s: SubdivisionDisplay) => bookHaloOn(s, haloDate);
  const countryHaloOn = (c: CountryDisplay) =>
    countryBookHaloOn(c, subdivisions, haloDate);
  const subHundredfoldOn = (s: SubdivisionDisplay) => hundredfold(s);
  const countryHundredfoldSignOn = (c: CountryDisplay) =>
    countryHundredfoldOn(c, subdivisions);
  const subTwofoldOn = (s: SubdivisionDisplay) => twofold(s);
  const countryTwofoldSignOn = (c: CountryDisplay) =>
    countryTwofoldOn(c, subdivisions);
  const subStillKnockingOn = (s: SubdivisionDisplay) => stillKnocking(s);
  const countryStillKnockingSignOn = (c: CountryDisplay) =>
    countryStillKnockingOn(c, subdivisions);
  const countryStillKnockingDeepSignOn = (c: CountryDisplay) =>
    countryStillKnockingDeepOn(c, subdivisions);
  const countryWatchOn = (c: CountryDisplay): boolean =>
    c.watches > 0 &&
    !subdivisions.some((s) => s.country === c.code && s.watches > 0);
  // THE WATCH HONOR (Nov 4, 2026) — the day's own badge set,
  // decided by watchHonorPlaces() over the day's normalized
  // rows, exactly as the real map decides it for the day it
  // shows while browsing: the portrait can never disagree.
  const watchHonorSet = new Set(
    watchHonorPlaces(countries, subdivisions).map((p) => p.code)
  );
  // THE WHOLE-EARTH GLOW (Nov 4, 2026) — unsaid: at a
  // thousand visits across the whole world, this portrait's
  // disc wears the covenant bow on its rim, decided by
  // worldGlowOn() over the portrait day's own country rows
  // (country rows only — the sum is the day's own total),
  // exactly as the real map decides it, so the portrait can
  // never disagree.
  const worldGlow = worldGlowOn(countries);

  return (
    <div
      className={`absolute inset-0 transition-opacity duration-[1200ms] ease-in-out [container-type:size] ${
        shown ? "opacity-100" : "opacity-0"
      }`}
      style={{
        // The dawn sea — the section map's own sea family,
        // warmed and lifted a step toward the hero stills'
        // first light, with a soft gold bloom behind the
        // disc's heart. The hero's scrim still settles over
        // it, as it settles over every slide.
        // (Nov 1, 2026, the lighter-sea pass: the family is
        // now the true ocean blue the section map wears —
        // #2a7ab0 → #1f6395 → #174a73 on the disc's face —
        // and this surround lifts in step with it, deepening
        // to the same rim at its edge, so the slide and the
        // real map below are the same world.)
        background:
          "radial-gradient(58% 46% at 50% 44%, rgba(228,185,92,0.20) 0%, rgba(228,185,92,0) 70%)," +
          "radial-gradient(130% 105% at 50% 38%, #35799f 0%, #256a90 46%, #1b527a 78%, #174a73 100%)",
      }}
    >
      {/* THE SEA SANDWICH (Dec 12, 2026 — the iOS fix; the
          layer law lives in components/SeaDisc.tsx): the
          living water used to ride INSIDE the portrait SVG
          below, in a <foreignObject>, which iOS Safari
          renders unclipped at its unscaled size — the sea
          ballooned out of the disc on a real iPhone. The
          water now rides as three plain stacked layers, the
          painting unchanged: (1) this underlay SVG — the
          sea's gradient ground and its still frame, native
          SVG, in the portrait's own meet-fitted geometry;
          (2) the HTML video layer — a square the size of
          the disc the meet fit draws (the smaller of this
          layer's own width and height, via container
          units), centered and lifted the same 4% the SVGs
          are, clipped to the face by a CSS circle; (3) the
          portrait SVG itself above both. The gradient and
          the face clip live in the underlay now — their
          only painters moved with them. On a browser too
          old for container units the video layer simply
          never sizes, and the underlay's still carries the
          sea, exactly the reduced-motion portrait. */}
      <svg
        viewBox={world.viewBox}
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none absolute inset-0 h-full w-full -translate-y-[4%]"
      >
        <defs>
          <radialGradient id="hero-map-sea" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2a7ab0" />
            <stop offset="55%" stopColor="#1f6395" />
            <stop offset="100%" stopColor="#174a73" />
          </radialGradient>
          <clipPath id="hero-map-disc-face">
            <circle cx="500" cy="500" r="497" />
          </clipPath>
        </defs>
        <circle cx="500" cy="500" r="497" fill="url(#hero-map-sea)" />
        <image
          href={SEA_STILL}
          x="0"
          y="0"
          width="1000"
          height="1000"
          clipPath="url(#hero-map-disc-face)"
          preserveAspectRatio="none"
        />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square overflow-hidden"
        style={{
          width: "min(100cqw, 100cqh)",
          transform: "translate(-50%, -50%) translateY(-4cqh)",
          clipPath: "circle(49.7% at 50% 50%)",
          WebkitClipPath: "circle(49.7% at 50% 50%)",
        }}
      >
        <SeaVideo still={SEA_STILL} video={SEA_VIDEO} className="h-full w-full" />
      </div>
      <svg
        viewBox={world.viewBox}
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full -translate-y-[4%]"
      >
        <defs>
          <filter id="hero-map-soft" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <filter id="hero-map-soft-lg" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          {/* the covenant bow's own softening (Nov 4, 2026) —
              a wider blur than hero-map-soft, so the rim's
              six bands melt into one another */}
          <filter id="hero-map-bow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          {/* the disc's face — the sea gradient of the real map
              (hero-map-sea: since Nov 1, 2026, the very same
              stops the section map wears, #2a7ab0 at the heart
              → #1f6395 → #174a73 at the rim, so both maps are
              the same world) and the disc's face clip
              (hero-map-disc-face) live in the underlay SVG
              above this one now (Dec 12, 2026, the iOS fix —
              see the sea sandwich note there); their painters
              moved with them. */}
        </defs>
        {/* the disc's sea — gradient, still, and the living
            footage — paints in the underlay SVG and the HTML
            layer beneath this SVG now (Dec 12, 2026, the iOS
            fix; see the sea sandwich note above). The water's
            whole story — the painted passes of Dec 4, 2026
            and the real water that ended them — still lives
            in BodyHeartbeat's sea note and lib/sea-assets.ts.
            This SVG carries the rim light and the land. */}
        <circle
          cx="500"
          cy="500"
          r="490"
          fill="none"
          stroke="#e8d9ae"
          strokeWidth="1"
          opacity="0.22"
        />
        <g
          transform={`translate(500 500) scale(${MAP_SCALE}) translate(-500 -500)`}
        >
          {/* the land — its edges softened by a wide blurred
              pass beneath the true one, so the world reads
              painted rather than printed. (Third pass, Nov 1,
              2026 — the dark earth, matching the section map:
              the parchment deepens to #5f5430, the blurred
              underlay 0.10 → 0.20 and the true pass 0.24 →
              0.58 with its border strengthened to 0.34, a
              step softer than the disc's own 0.78 as this
              slide has always sat quieter — measured the
              same way as the disc: the land darkens from
              L* ~55 to ~36 and every light's contrast over
              it rises; see BodyHeartbeat's ground note.) */}
          <path
            d={world.land}
            fill="#5f5430"
            fillRule="evenodd"
            opacity="0.20"
            filter="url(#hero-map-soft-lg)"
          />
          {/* LAND IS SOLID here too (Jason, Dec 4, 2026 — the
              no-see-through law covers every map surface): the
              hero's true pass renders fully opaque, like the
              disc's; the blurred underlay beneath it is now
              invisible on land and only softens the rim. */}
          <path
            d={world.land}
            fill="#5f5430"
            fillRule="evenodd"
            stroke="#e8d9ae"
            strokeWidth="0.6"
            strokeOpacity="0.34"
          />
          {/* the unsaid deep tier — first among the marks, under
              every light, voiceless as it is on the real map */}
          {countries.map((c) =>
            countryStillKnockingDeepSignOn(c) ? (
              c.geo ? (
                <StillKnockingDeepGlowMark
                  key={`knocking-deep-${c.code}`}
                  idKey={`hero-${c.code}`}
                  d={c.geo.path}
                  filterId="hero-map-soft"
                />
              ) : c.centroid ? (
                <StillKnockingDeepGlowMark
                  key={`knocking-deep-${c.code}`}
                  idKey={`hero-${c.code}`}
                  cx={c.centroid.cx}
                  cy={c.centroid.cy}
                  r={lightRadius(c.total) * 2.1 + 6}
                  filterId="hero-map-soft"
                />
              ) : null
            ) : null
          )}
          {/* still knocking — country glows bloom under the lights */}
          {countries.map((c) =>
            countryStillKnockingSignOn(c) ? (
              c.geo ? (
                <StillKnockingGlowMark
                  key={`knocking-${c.code}`}
                  d={c.geo.path}
                  filterId="hero-map-soft"
                />
              ) : c.centroid ? (
                <StillKnockingGlowMark
                  key={`knocking-${c.code}`}
                  cx={c.centroid.cx}
                  cy={c.centroid.cy}
                  r={lightRadius(c.total) * 2.1 + 6}
                  filterId="hero-map-soft"
                />
              ) : null
            ) : null
          )}
          {/* a subdivision's glow, within its borders only */}
          {subdivisions.map((s) =>
            subStillKnockingOn(s) && s.geo ? (
              <StillKnockingGlowMark
                key={`knocking-${s.code}`}
                d={s.geo.path}
                withinBorders
                filterId="hero-map-soft"
              />
            ) : null
          )}
          {/* country silhouettes — ember and opens-only places at
              their graduated faintness (kindling's red when it is
              earned); full lights breathing in gold */}
          {countries.map((c, i) =>
            c.geo ? (
              tierOf(c) !== "full" ? (
                <path
                  key={`sil-${c.code}`}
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
              ) : (
                <g
                  key={`sil-${c.code}`}
                  className="hb-glow"
                  style={{ animationDelay: `${(i % 5) * 0.9}s` }}
                >
                  {/* the painterly halo — a second, wider pass of
                      the light's own glow, so the gold blooms the
                      way lamplight blooms in the stills */}
                  <path
                    d={c.geo.path}
                    fill="#e4b95c"
                    fillRule="evenodd"
                    opacity={silhouetteGlow(c.total) * 0.8}
                    filter="url(#hero-map-soft-lg)"
                  />
                  <path
                    d={c.geo.path}
                    fill="#e4b95c"
                    fillRule="evenodd"
                    opacity={silhouetteGlow(c.total)}
                    filter="url(#hero-map-soft)"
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
          {/* subdivision silhouettes — the finest geography at full
              treatment; opens-only subdivisions as embers */}
          {subdivisions.map((s, i) =>
            s.geo ? (
              s.total > 0 ? (
                <g
                  key={`sub-${s.code}`}
                  className="hb-glow"
                  style={{ animationDelay: `${((i + 2) % 5) * 0.9}s` }}
                >
                  <path
                    d={s.geo.path}
                    fill="#ffdf8a"
                    fillRule="evenodd"
                    opacity={subdivisionGlow(s.total) * 0.8}
                    filter="url(#hero-map-soft-lg)"
                  />
                  <path
                    d={s.geo.path}
                    fill="#ffdf8a"
                    fillRule="evenodd"
                    opacity={subdivisionGlow(s.total)}
                    filter="url(#hero-map-soft)"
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
                  {/* the subdivision's heart rides the lifted
                      heads layer below (Dec 1, 2026) */}
                </g>
              ) : (
                <path
                  key={`sub-${s.code}`}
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
              )
            ) : null
          )}
          {/* the still-knocking frames, above the lights */}
          {subdivisions.map((s) =>
            subStillKnockingOn(s) && s.geo ? (
              <StillKnockingTraceMark key={`knocking-trace-${s.code}`} idKey={s.code} d={s.geo.path} />
            ) : null
          )}
          {/* THE SUBDIVISION HEADS — each lit subdivision's
              heart at its own center, as on the real map.
              (The stems that tied the lifted heads down for
              one day — Dec 1, 2026 — are retired with the
              lift itself, on Jason's settled ruling: no
              lifted heads, no stems, on either surface.) */}
          {subdivisions.map((s, i) => {
            if (!s.geo || s.total <= 0) return null;
            return (
              <g
                key={`head-${s.code}`}
                className="hb-glow"
                style={{ animationDelay: `${((i + 2) % 5) * 0.9}s` }}
                aria-hidden="true"
              >
                <circle cx={s.geo.cx} cy={s.geo.cy} r="6.5" fill="#ffdf8a" opacity="0.3" />
                <circle cx={s.geo.cx} cy={s.geo.cy} r="2.6" fill="#fff3c4" />
              </g>
            );
          })}
          {/* country hearts — the bright core of each full light;
              an ember or opens-only place with no silhouette rests
              as its faint disc, heartless, as on the real map.
              (Dec 1, 2026 — the heart wears the real map's smaller
              measure (halo 4.0, core 1.7), so the nearest neighbors
              — the Netherlands and Belgium, their hearts now 11.1
              units apart in lib/world-map.json — read as two
              lights; see BodyHeartbeat's note.) */}
          {countries.map((c, i) => {
            if (!c.centroid) return null;
            if (tierOf(c) !== "full") {
              if (c.geo) return null;
              return (
                <circle
                  key={`heart-${c.code}`}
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
          {/* the blue video-watch inner traces */}
          {subdivisions.map((s) =>
            s.watches > 0 && s.geo ? (
              <WatchTraceMark key={`watch-${s.code}`} idKey={s.code} d={s.geo.path} />
            ) : null
          )}
          {countries.map((c) =>
            countryWatchOn(c) ? (
              c.geo ? (
                <WatchTraceMark key={`watch-${c.code}`} idKey={c.code} d={c.geo.path} />
              ) : c.centroid ? (
                <WatchTraceMark
                  key={`watch-${c.code}`}
                  idKey={c.code}
                  cx={c.centroid.cx}
                  cy={c.centroid.cy}
                  fallbackR={lightRadius(c.total) * 2.1 + 2}
                />
              ) : null
            ) : null
          )}
          {/* the twofold gold rings — just before the
              hundredfold's, so the second ring stands outside
              the first as it does on the real map */}
          {countries.map((c) =>
            countryTwofoldSignOn(c) ? (
              c.geo ? (
                <TwofoldRingMark key={`twofold-${c.code}`} idKey={c.code} d={c.geo.path} />
              ) : c.centroid ? (
                <TwofoldRingMark
                  key={`twofold-${c.code}`}
                  idKey={c.code}
                  cx={c.centroid.cx}
                  cy={c.centroid.cy}
                  r={lightRadius(c.total) * 2.1 + 16}
                />
              ) : null
            ) : null
          )}
          {subdivisions.map((s) =>
            subTwofoldOn(s) && s.geo ? (
              <TwofoldRingMark key={`twofold-${s.code}`} idKey={s.code} d={s.geo.path} />
            ) : null
          )}
          {/* the hundredfold gold rings — just before the ivory,
              so the two nest as they do on the real map */}
          {countries.map((c) =>
            countryHundredfoldSignOn(c) ? (
              c.geo ? (
                <HundredfoldRingMark key={`hundredfold-${c.code}`} idKey={c.code} d={c.geo.path} />
              ) : c.centroid ? (
                <HundredfoldRingMark
                  key={`hundredfold-${c.code}`}
                  idKey={c.code}
                  cx={c.centroid.cx}
                  cy={c.centroid.cy}
                  r={lightRadius(c.total) * 2.1 + 10}
                />
              ) : null
            ) : null
          )}
          {subdivisions.map((s) =>
            subHundredfoldOn(s) && s.geo ? (
              <HundredfoldRingMark key={`hundredfold-${s.code}`} idKey={s.code} d={s.geo.path} />
            ) : null
          )}
          {/* the vine-green book-finished rings — last, over all */}
          {countries.map((c) =>
            countryHaloOn(c) ? (
              c.geo ? (
                <g key={`halo-${c.code}`}>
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
                <circle
                  key={`halo-${c.code}`}
                  cx={c.centroid.cx}
                  cy={c.centroid.cy}
                  r={lightRadius(c.total) * 2.1 + 5}
                  fill="none"
                  stroke="#aede59"
                  strokeWidth="1.0"
                  strokeOpacity="0.9"
                />
              ) : null
            ) : null
          )}
          {subdivisions.map((s) =>
            subHaloOn(s) && s.geo ? (
              <g key={`halo-${s.code}`}>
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
          {/* the watch honor badges — last, over all, as on
              the real map: a blue play badge at the shoulder
              of the heart of every place whose day brought
              ten or more video watches */}
          {countries.map((c) =>
            watchHonorSet.has(c.code) && c.centroid ? (
              <WatchHonorMark
                key={`watch-honor-${c.code}`}
                cx={c.centroid.cx}
                cy={c.centroid.cy}
              />
            ) : null
          )}
          {subdivisions.map((s) =>
            watchHonorSet.has(s.code) && s.geo ? (
              <WatchHonorMark
                key={`watch-honor-${s.code}`}
                cx={s.geo.cx}
                cy={s.geo.cy}
              />
            ) : null
          )}
        </g>
        {/* the whole-earth glow — unsaid: the covenant bow
            on the portrait's rim, drawn last, when the
            portrait day's world reached a thousand visits */}
        {worldGlow ? <WorldGlowRimMark filterId="hero-map-bow" /> : null}
      </svg>
      {/* The answered line (Dec 1, 2026 — the real map's rule,
          followed here as in every mark): on a day a prayer
          was answered, the testimony stands in words at the
          slide's head — one quiet line naming the day's
          answered set, with the one sunburst at its left as
          its emblem — and no mark over the land says it.
          It belongs to the day, not to the best-five pass:
          it stands whenever this portrait's own day earned
          it, fading with its day like the caption below. */}
      {answeredNames.length > 0 ? (
        <p className="absolute inset-x-0 top-5 flex items-center justify-center gap-2 px-6 text-center text-[13px] font-medium tracking-wide text-cream-100/85 sm:top-7 sm:text-sm">
          <AnsweredSunGlyph />
          <span>
            Prayed for — and then they read:{" "}
            <span className="font-semibold text-gold-300">
              {answeredNames.join(" · ")}
            </span>
          </span>
        </p>
      ) : null}
      {/* The day's name (Nov 2, 2026) — carried only on the
          best-five pass: the day's real date in long form and
          its real chapter count, small at the slide's foot in
          the hero's own type, fading with its day. A single-day
          portrait (fewer than two qualifying days) wears no
          caption, exactly as the slide always stood. */}
      {caption ? (
        <p className="absolute inset-x-0 bottom-5 text-center text-[13px] font-medium tracking-wide text-cream-100/85 sm:bottom-7 sm:text-sm">
          <span className="font-semibold text-gold-300">
            {longDateOf(day.date)}
          </span>
          {" · "}
          {day.total} {day.total === 1 ? "chapter" : "chapters"} read or
          heard
        </p>
      ) : null}
    </div>
  );
}
