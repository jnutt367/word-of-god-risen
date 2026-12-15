"use client";

/**
 * The Christmas dressing for the hero (Jason, Dec 9, 2026:
 * "All three — section ready too," approving the drawn concepts
 * at ~/workspace/app-xmas-concepts/, concept B; deepened Dec 10,
 * 2026 by Jason's word: "make Garland instead of just the little
 * green ribbons — I want it to look like it's something that could
 * be in a film," and "make the snow actual flakes too"): a lush
 * evergreen garland draped along the hero's top edge in three
 * swags, and a gentle snowfall over the hero only, never the
 * whole page: soft small flakes, and a few larger true
 * crystalline flakes drifting slower in front of them for depth.
 *
 * THE GARLAND IS NOW THE REAL PINE (Dec 15, 2026 — Jason, on the
 * Page profile wreath he had just crowned: "can you make the
 * same style on the Garland on the app that looks amazing on the
 * logo there for the profile"; the map's rim took the crowned
 * wreath that morning, and when he asked after the top garland
 * again that afternoon, this redress followed). The drawn SVG
 * garland that served from Dec 9 — layered bough shapes with the
 * bulbs, cones and berries riding it as spans — is retired: the
 * strip across the top is now one photographic still
 * (public/images/hero-garland-photo-wide-2026-12-15.webp,
 * 3390 × 250, alpha throughout), derived from the crowned
 * wreath photograph itself — the same fir, warm lights, red
 * berries and pinecones that ring the emblem and the Earth
 * map. Its five seats are the wreath's own bottom arc,
 * polar-unwrapped at true scale (no vertical squash) and laid
 * side by side (the second and fourth mirrored), so the
 * greenery is literally the crowned greenery, draped as the
 * drawn garland draped. The first strip (2400 × 344, three
 * seats) read too tall; Jason, Dec 15, 2026: "make the top
 * garland a lot less tall and more wide even if there needs
 * to be expanded" — this wider, shallower band (its rendered
 * height is about half the first strip's) is that word.
 * This component fetches a still; it generates nothing.
 * The lights in the photograph rest as they are — the drawn
 * bulbs and their twinkle went with the drawn boughs.
 *
 * The snowfall is untouched: the flakes are plain spans and
 * small drawn crystals, and the only motion is transform and
 * opacity (see .xmas-flake and .xmas-flake-big in
 * app/globals.css). The layer is pointer-events-none decoration
 * from edge to edge — every door and word in the hero works
 * exactly as before, and nothing outside the hero is touched:
 * the header, the Earth map and the rest of the page wear no
 * dressing.
 *
 * Reduced motion (the house rule, kept here as everywhere): for
 * readers who prefer it there is no snowfall at all — neither
 * the small flakes nor the crystals are shown. The garland
 * itself never moves.
 *
 * Every placement is computed once, at module scope, from fixed
 * seeds — so the server and the browser draw the identical
 * dressing, and it never shifts between visits.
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

// The larger true flakes (Jason, Dec 10, 2026): a few crystalline
// snowflakes — six branched arms around a small hexagon, drawn
// once below as an SVG — drifting slower than the small flakes
// and turning gently as they fall, in front of them, at a low
// opacity that never competes with the hero's words.
interface BigFlake extends Flake {
  spin: number; // degrees turned across one fall
}

const BIG_FLAKES: BigFlake[] = (() => {
  const rnd = seeded(20261225);
  return Array.from({ length: 7 }, () => ({
    left: 4 + rnd() * 92,
    size: 24 + rnd() * 16,
    duration: 24 + rnd() * 14,
    delay: -rnd() * 38,
    sway: (rnd() - 0.5) * 110,
    opacity: 0.1 + rnd() * 0.1,
    spin: (rnd() - 0.5) * 420,
  }));
})();

// One arm of the crystal, in a 48 × 48 space centred on (0, 0):
// a stem with two pairs of branches. Six rotated copies of it,
// plus the centre hexagon, make the flake. The geometry is kept
// bold and simple on purpose — it has to read as a snowflake at
// phone size, not dissolve into lace.
const CRYSTAL_ARM =
  "M 0 -3.5 L 0 -19 M 0 -8.5 L -4.6 -13 M 0 -8.5 L 4.6 -13 M 0 -13.5 L -3.4 -17 M 0 -13.5 L 3.4 -17";
const CRYSTAL_CORE = "4,0 2,3.46 -2,3.46 -4,0 -2,-3.46 2,-3.46";

function CrystalFlake() {
  return (
    <svg
      className="block h-full w-full"
      viewBox="-24 -24 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    >
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} d={CRYSTAL_ARM} transform={`rotate(${a})`} />
      ))}
      <polygon points={CRYSTAL_CORE} />
    </svg>
  );
}

export default function ChristmasDressing() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {/* The garland — five seats of the crowned wreath's own
          fir across the hero's top edge, one photographic still
          (see the header note): real boughs, the warm lights
          nestled in them, red berries and pinecones riding the
          band, laid wide and shallow as Jason directed. It is
          a still — nothing in it moves, at any width, for any
          reader. The -clean revision (Dec 15, 2026, later) is
          the same matte with one residue removed: a five-row
          semi-opaque film the matting had left along the
          canvas's bottom edge is cleared to true transparency,
          and the fresh filename keeps any stale cache from
          serving the earlier file. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- the crowned wreath's greenery is one graded photographic still; the image optimizer would recompress its needles and lights */}
      <img
        src="/images/hero-garland-photo-wide-transparent-clean-2026-12-15.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-x-0 top-0 block h-auto w-full select-none"
      />

      {/* The snowfall — forty soft flakes over the hero only,
          and the seven true crystals drifting slower in front of
          them. Under reduced motion the .xmas-flake and
          .xmas-flake-big classes hide them whole (see
          app/globals.css). */}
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
      {BIG_FLAKES.map((f, i) => (
        <span
          key={i}
          className="xmas-flake-big absolute top-0 text-cream-50"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--xmas-sway": `${f.sway}px`,
              "--xmas-spin": `${f.spin}deg`,
            } as React.CSSProperties
          }
        >
          <CrystalFlake />
        </span>
      ))}
    </div>
  );
}
