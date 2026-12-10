"use client";

/**
 * The Christmas dressing for the hero (Jason, Dec 9, 2026:
 * "All three — section ready too," approving the drawn concepts
 * at ~/workspace/app-xmas-concepts/, concept B; deepened Dec 10,
 * 2026 by Jason's word: "make Garland instead of just the little
 * green ribbons — I want it to look like it's something that could
 * be in a film," and "make the snow actual flakes too"): a lush
 * evergreen garland draped along the hero's top edge — three full
 * swags of layered pine boughs with the warm bulbs nestled into
 * the greenery, pinecones and deep-red berries worked in
 * sparingly — and a gentle snowfall over the hero only, never the
 * whole page: soft small flakes, and a few larger true crystalline
 * flakes drifting slower in front of them for depth.
 *
 * Everything here is drawn, nothing fetched: the garland's mass
 * is one SVG of layered bough shapes, the bulbs, cones and berry
 * clusters ride it as spans so they stay crisp at every width,
 * the flakes are plain spans and small drawn crystals, and the
 * only motion is transform and opacity (see .xmas-flake,
 * .xmas-flake-big and .xmas-bulb in app/globals.css). The layer
 * is pointer-events-none decoration from edge to edge — every
 * door and word in the hero works exactly as before, and nothing
 * outside the hero is touched: the header, the Earth map and the
 * rest of the page wear no dressing.
 *
 * Reduced motion (the house rule, kept here as everywhere): for
 * readers who prefer it there is no snowfall at all — neither the
 * small flakes nor the crystals are shown — and the bulbs rest
 * lit, untwinkling. The garland itself never moves.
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

// ——— The garland ———
//
// The garland's geometry, in its own 1200 × 170 space: three
// swags, each a quadratic curve sagging from the hero's top edge
// between its anchor points. Everything in the garland — the
// bough shapes in the SVG, the bulbs, the pinecones, the berry
// clusters — is placed from this same curve, so the pieces can
// never drift apart at any width.
const SWAG_TOP = 2;
const SWAG_CTRL = 150;
const SWAG_SPAN = 400;

function swagPoint(swag: number, t: number): { x: number; y: number } {
  const x0 = swag * SWAG_SPAN;
  const mt = 1 - t;
  return {
    x: mt * mt * x0 + 2 * mt * t * (x0 + SWAG_SPAN / 2) + t * t * (x0 + SWAG_SPAN),
    y: mt * mt * SWAG_TOP + 2 * mt * t * SWAG_CTRL + t * t * SWAG_TOP,
  };
}

// The curve's direction at t, in degrees — the boughs lie along
// the drape, never across it.
function swagAngle(swag: number, t: number): number {
  const dx = 2 * (1 - t) * (SWAG_SPAN / 2) + 2 * t * (SWAG_SPAN / 2);
  const dy = 2 * (1 - t) * (SWAG_CTRL - SWAG_TOP) + 2 * t * (SWAG_TOP - SWAG_CTRL);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

// One bough puff: a soft ellipse of pine, laid along the curve.
interface Puff {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rot: number;
  fill: string;
}

// The garland is built in three layers of puffs — a dark back
// layer for depth, a mid layer for the body, a lighter front
// layer for the lit surface — each puff jittered by the seed so
// no two swags are stamped copies of each other. The garland
// sags thin at its anchors and hangs full at each swag's heart,
// as a real one does.
const GARLAND_LAYERS: {
  count: number;
  dy: number;
  base: number;
  palette: string[];
}[] = [
  { count: 11, dy: -3, base: 37, palette: ["#112c1b", "#173d24", "#1a4527"] },
  { count: 12, dy: 3, base: 31, palette: ["#1e5230", "#256b3a", "#2a7440"] },
  { count: 12, dy: 9, base: 23, palette: ["#2f7a44", "#3c9153", "#49a35f"] },
];

const GARLAND_PUFFS: Puff[][] = (() => {
  const rnd = seeded(20261210);
  return GARLAND_LAYERS.map((layer) =>
    [0, 1, 2].flatMap((s) =>
      Array.from({ length: layer.count }, (_, i) => {
        const t = (i + 0.5) / layer.count + (rnd() - 0.5) * 0.04;
        const p = swagPoint(s, t);
        const full = 0.55 + 0.65 * Math.pow(Math.sin(Math.PI * t), 0.8);
        const rx = layer.base * full * (0.85 + rnd() * 0.35);
        return {
          x: p.x + (rnd() - 0.5) * 7,
          y: p.y + layer.dy + (rnd() - 0.5) * 4,
          rx,
          ry: rx * 0.52,
          rot: swagAngle(s, t) + (rnd() - 0.5) * 28,
          fill: layer.palette[Math.floor(rnd() * layer.palette.length)],
        };
      }),
    ),
  );
})();

// The needle texture: short strokes fanning down from the front
// puffs, gathered into one path per swag. Their stroke width is
// non-scaling, so the needles stay fine at every width.
const NEEDLE_PATHS: string[] = (() => {
  const rnd = seeded(20261211);
  const front = GARLAND_PUFFS[2];
  return [0, 1, 2].map((s) => {
    const parts: string[] = [];
    front
      .filter((p) => p.x >= s * SWAG_SPAN && p.x < (s + 1) * SWAG_SPAN)
      .forEach((p) => {
        [-26, 0, 26].forEach((spread) => {
          const a = ((p.rot + 90 + spread) * Math.PI) / 180;
          const len = 11 + rnd() * 5;
          const x1 = p.x;
          const y1 = p.y + 2;
          parts.push(
            `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${(x1 + Math.cos(a) * len).toFixed(1)} ${(y1 + Math.sin(a) * len).toFixed(1)}`,
          );
        });
      });
    return parts.join(" ");
  });
})();

// The bulbs ride the curve as before — five to a swag — but sit
// a little down into the front of the greenery now, nestled
// among the boughs rather than hung beneath a ribbon. A dark
// socket drawn in the SVG at each bulb's place seats it.
const BULBS: { x: number; y: number; delay: number }[] = [0, 1, 2].flatMap(
  (s) =>
    [0.14, 0.32, 0.5, 0.68, 0.86].map((t, i) => {
      const p = swagPoint(s, t);
      return { x: p.x, y: p.y + 9, delay: (s * 5 + i) * 0.37 };
    }),
);

// Pinecones, two to a swag, tucked at the garland's lower front
// edge; and clusters of deep-red berries, three to a swag,
// nestled on the front layer. Both are drawn as small fixed-size
// spans, so they read as themselves at phone width.
interface Accent {
  x: number;
  y: number;
  rot: number;
}

const PINECONES: Accent[] = (() => {
  const rnd = seeded(20261212);
  return [0, 1, 2].flatMap((s) =>
    [0.26, 0.74].map((t) => {
      const p = swagPoint(s, t + (rnd() - 0.5) * 0.05);
      return { x: p.x, y: p.y + 15, rot: (rnd() - 0.5) * 24 };
    }),
  );
})();

const BERRIES: Accent[] = (() => {
  const rnd = seeded(20261213);
  return [0, 1, 2].flatMap((s) =>
    [0.2, 0.55, 0.82].map((t) => {
      const p = swagPoint(s, t + (rnd() - 0.5) * 0.05);
      return { x: p.x, y: p.y + 11, rot: (rnd() - 0.5) * 30 };
    }),
  );
})();

function Pinecone() {
  return (
    <svg className="block h-full w-full" viewBox="0 0 34 44" fill="none">
      <path
        d="M17 4 C25 10 29 19 27.5 29 C26 38 22 42 17 42 C12 42 8 38 6.5 29 C5 19 9 10 17 4 Z"
        fill="#6b4527"
      />
      <g stroke="#472c14" strokeWidth="2" strokeLinecap="round">
        <path d="M9 14 Q13 18.5 17 14 Q21 18.5 25 14" />
        <path d="M7.5 22 Q12 26.5 17 22 Q22 26.5 26.5 22" />
        <path d="M8 30 Q12.5 34 17 30 Q21.5 34 26 30" />
        <path d="M11 37 Q14 40 17 37 Q20 40 23 37" />
      </g>
      <g stroke="#96683c" strokeWidth="1.3" strokeLinecap="round" opacity="0.8">
        <path d="M10 12.6 Q13 16 16 13" />
        <path d="M9 20.6 Q12.5 24 16 21" />
        <path d="M9.5 28.6 Q13 31.5 16 29" />
      </g>
      <path d="M17 4 L17 1" stroke="#3c5a2e" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function BerryCluster() {
  return (
    <svg className="block h-full w-full" viewBox="0 0 30 26" fill="none">
      <path
        d="M15 25 L10 11 M15 25 L20 9 M15 25 L15 7"
        stroke="#2e5b34"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="10" cy="9" r="4.6" fill="#a01f31" />
      <circle cx="20" cy="7.5" r="4.2" fill="#931b2c" />
      <circle cx="15" cy="5" r="4.8" fill="#a82438" />
      <g fill="#e58a94" opacity="0.85">
        <circle cx="8.6" cy="7.6" r="1.4" />
        <circle cx="18.7" cy="6.2" r="1.2" />
        <circle cx="13.6" cy="3.7" r="1.4" />
      </g>
    </svg>
  );
}

// The garland's rendered height — every span position below is
// scaled from the 170-unit geometry space into these pixels.
const GARLAND_H = 92;
const GARLAND_SPACE_H = 170;

function spanPos(x: number, y: number): React.CSSProperties {
  return {
    left: `${(x / 1200) * 100}%`,
    top: (y / GARLAND_SPACE_H) * GARLAND_H,
  };
}

export default function ChristmasDressing() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {/* The garland — three lush swags of layered pine across
          the hero's top edge. The bough mass is one SVG: a soft
          shadow of the back layer, the three puff layers, the
          needle strokes, and a dark socket at each bulb's place.
          The bulbs, pinecones and berries ride it as spans so
          they stay crisp at every width. */}
      <div className="absolute inset-x-0 top-0" style={{ height: GARLAND_H }}>
        <svg
          className="block h-full w-full"
          viewBox="0 0 1200 170"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <ellipse id="xmas-puff" cx="0" cy="0" rx="1" ry="1" />
          </defs>
          {/* The garland's own soft shadow, cast a little below
              the back layer — the depth that lets it sit in the
              scene like a real dressing on a mantel. */}
          <g opacity="0.38" style={{ filter: "blur(4px)" }}>
            {GARLAND_PUFFS[0].map((p, i) => (
              <use
                key={i}
                href="#xmas-puff"
                fill="#081c10"
                transform={`translate(${p.x} ${p.y + 7}) rotate(${p.rot}) scale(${p.rx} ${p.ry})`}
              />
            ))}
          </g>
          {GARLAND_PUFFS.map((layer, li) => (
            <g key={li}>
              {layer.map((p, i) => (
                <use
                  key={i}
                  href="#xmas-puff"
                  fill={p.fill}
                  transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${p.rx} ${p.ry})`}
                />
              ))}
            </g>
          ))}
          {/* The bulb sockets — a dark seat in the greenery at
              each bulb's place, so the light rests IN the garland. */}
          {BULBS.map((b, i) => (
            <ellipse
              key={i}
              cx={b.x}
              cy={b.y}
              rx="8.5"
              ry="6"
              fill="#0b2413"
              opacity="0.85"
            />
          ))}
          <g stroke="#57b06c" strokeWidth="1.7" strokeLinecap="round" opacity="0.55">
            {NEEDLE_PATHS.map((d, i) => (
              <path key={i} d={d} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        </svg>
        {BULBS.map((b, i) => (
          <span
            key={i}
            className="absolute"
            style={{
              ...spanPos(b.x, b.y),
              transform: "translate(-50%, -50%)",
            }}
          >
            <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-400/25 blur-[4px]" />
            <span
              className="xmas-bulb relative block h-2 w-2 rounded-full bg-gold-300 shadow-[0_0_8px_2px_rgba(228,185,92,0.55)]"
              style={{ animationDelay: `${b.delay}s` }}
            />
          </span>
        ))}
        {PINECONES.map((c, i) => (
          <span
            key={i}
            className="absolute block h-[22px] w-[17px]"
            style={{
              ...spanPos(c.x, c.y),
              transform: `translate(-50%, -50%) rotate(${c.rot}deg)`,
            }}
          >
            <Pinecone />
          </span>
        ))}
        {BERRIES.map((c, i) => (
          <span
            key={i}
            className="absolute block h-[13px] w-[15px]"
            style={{
              ...spanPos(c.x, c.y),
              transform: `translate(-50%, -50%) rotate(${c.rot}deg)`,
            }}
          >
            <BerryCluster />
          </span>
        ))}
      </div>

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
