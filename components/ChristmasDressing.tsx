"use client";

/**
 * The Christmas dressing for the hero (Jason, Dec 9, 2026:
 * "All three — section ready too," approving the drawn concepts
 * at ~/workspace/app-xmas-concepts/, concept B): a garland swag
 * hanging from the hero's top edge — three scalloped green arcs
 * carrying warm gold bulbs — and a gentle snowfall over the hero
 * only, never the whole page.
 *
 * Everything here is drawn, nothing fetched: the swag is one SVG
 * path, the bulbs and flakes are plain spans, and the only motion
 * is transform and opacity (see .xmas-flake and .xmas-bulb in
 * app/globals.css). The layer is pointer-events-none decoration
 * from edge to edge — every door and word in the hero works
 * exactly as before, and nothing outside the hero is touched:
 * the header, the Earth map and the rest of the page wear no
 * dressing.
 *
 * Reduced motion (the house rule, kept here as everywhere): for
 * readers who prefer it there is no snowfall at all — the flakes
 * are not shown — and the bulbs rest lit, untwinkling.
 *
 * The flake and bulb placements are computed once, at module
 * scope, from a fixed seed — so the server and the browser draw
 * the identical sky, and the dressing never shifts between
 * visits.
 */

// A small fixed-seed generator: the same sequence on the server,
// on the client, and on every visit.
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface Flake {
  left: number; // percent of the hero's width
  size: number; // px
  duration: number; // seconds per fall
  delay: number; // negative seconds — the sky starts already falling
  sway: number; // px of sideways drift across the fall
  opacity: number;
}

const FLAKES: Flake[] = (() => {
  const rnd = seeded(20261209);
  return Array.from({ length: 40 }, () => ({
    left: rnd() * 100,
    size: 2 + rnd() * 3.5,
    duration: 8 + rnd() * 8,
    delay: -rnd() * 16,
    sway: (rnd() - 0.5) * 36,
    opacity: 0.35 + rnd() * 0.5,
  }));
})();

// The garland's geometry, in its own 1200 × 96 space: three swags,
// each a quadratic curve dipping from the hero's top edge. Bulbs
// ride the same curves the SVG path draws, so the two can never
// drift apart.
const SWAG_TOP = 6;
const SWAG_DIP = 120;
const SWAG_SPAN = 400;

function swagPoint(swag: number, t: number): { x: number; y: number } {
  const x0 = swag * SWAG_SPAN;
  const mt = 1 - t;
  return {
    x: mt * mt * x0 + 2 * mt * t * (x0 + SWAG_SPAN / 2) + t * t * (x0 + SWAG_SPAN),
    y: mt * mt * SWAG_TOP + 2 * mt * t * SWAG_DIP + t * t * SWAG_TOP,
  };
}

const GARLAND_PATH = [0, 1, 2]
  .map(
    (s) =>
      `M ${s * SWAG_SPAN} ${SWAG_TOP} Q ${s * SWAG_SPAN + SWAG_SPAN / 2} ${SWAG_DIP} ${(s + 1) * SWAG_SPAN} ${SWAG_TOP}`,
  )
  .join(" ");

const BULBS: { x: number; y: number; delay: number }[] = [0, 1, 2].flatMap(
  (s) =>
    [0.12, 0.3, 0.5, 0.7, 0.88].map((t, i) => ({
      ...swagPoint(s, t),
      delay: (s * 5 + i) * 0.37,
    })),
);

// The garland's rendered height — the bulb positions below are
// scaled from the 96-unit geometry space into these pixels.
const GARLAND_H = 76;

export default function ChristmasDressing() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {/* The garland — three green swags across the hero's top
          edge, drawn as one SVG path; the bulbs ride it as spans
          so they stay round at every width. */}
      <div className="absolute inset-x-0 top-0" style={{ height: GARLAND_H }}>
        <svg
          className="block h-full w-full"
          viewBox="0 0 1200 96"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d={GARLAND_PATH}
            stroke="#1d4a2a"
            strokeWidth="11"
            strokeLinecap="round"
            transform="translate(0 3)"
          />
          <path
            d={GARLAND_PATH}
            stroke="#2e6b3e"
            strokeWidth="8"
            strokeLinecap="round"
          />
        </svg>
        {BULBS.map((b, i) => (
          <span
            key={i}
            className="absolute"
            style={{
              left: `${(b.x / 1200) * 100}%`,
              top: (b.y / 96) * GARLAND_H,
              transform: "translate(-50%, -50%)",
            }}
          >
            <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-400/25 blur-[4px]" />
            <span
              className="xmas-bulb relative block h-[7px] w-[7px] rounded-full bg-gold-300 shadow-[0_0_8px_2px_rgba(228,185,92,0.55)]"
              style={{ animationDelay: `${b.delay}s` }}
            />
          </span>
        ))}
      </div>

      {/* The snowfall — forty flakes over the hero only. Under
          reduced motion the .xmas-flake class hides them whole
          (see app/globals.css). */}
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="xmas-flake absolute top-0 rounded-full bg-cream-50"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--xmas-sway": `${f.sway}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
