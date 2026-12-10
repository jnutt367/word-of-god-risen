"use client";

import type { CSSProperties } from "react";

/**
 * THE MAP WREATH (Dec 10, 2026 — Jason's word: "make Garland
 * around it like we have at the top... in place of the ice
 * wall," ❤️ on the proposal the same morning): for the
 * Christmas season the Earth map wears a wreath — a full ring
 * of evergreen garland seated on the disc's rim, where the
 * sheet's painted ice wall stands — in the same construction
 * as the hero's garland (components/ChristmasDressing.tsx):
 * three seeded layers of bough puffs (dark back, mid body, lit
 * front), fine needle strokes fanning outward, warm bulbs
 * nestled into the greenery in dark sockets, pinecones and
 * deep-red berries worked in sparingly, so the whole home
 * page wears one dressing.
 *
 * THE MAP UNDERNEATH IS UNTOUCHED. This component is a pure
 * overlay: it renders one absolutely-positioned SVG over the
 * disc's own box (inset −8% / width 116%, so its 1160-unit
 * space carries the disc's 1000 units at their true scale,
 * centre on centre), inside the disc's relative wrapper and
 * BEFORE the zoom controls in DOM order, so the buttons paint
 * above the greenery and stay fully usable; the overlay is
 * pointer-events-none and aria-hidden, and it does not zoom —
 * the wreath dresses the disc's rim on the sheet, not the
 * geography, whose zoom lives inside the disc's own box.
 * Geography, sea, corner angels, swirls, lights, rings — every
 * crowned element — render exactly as before, byte for byte;
 * BodyHeartbeat's only change is the import, the
 * SEASONAL_MAP_WREATH flag, and this overlay's one line.
 * January flips the flag and the map is exactly itself.
 *
 * THE SEAT, MEASURED (Dec 10, 2026, on the live sheet —
 * public/images/map-corners-frame-ferguson-solid-1584-
 * swirlbase-2026-12-07.webp, disc centre (792, 1052) sheet px,
 * 1.0654 px per disc unit): the painted ice band spans
 * r ≈ 497–530 disc units (thinnest at bottom centre, where it
 * ends ≈ 506–514 and the disc's dark side wall carries on
 * beyond it). The ring's heart sits at r = 524, on the band's
 * outer half; replicating the seeded build unit for unit, the
 * garland's whole body spans r ≈ 497–548 — on the wall around
 * most of the circle, and at the bottom, where the wall is
 * thinnest, across the side wall just beyond it — and its
 * innermost puff edge measures r = 497.2: nothing crosses the
 * face edge (r = 497), so no land, no sea, no light, and no
 * marker is covered anywhere. Outward, the sheet's nearest
 * protected ink was measured in every direction: the side
 * margins' engraving at r ≈ 587, the cartouche at r ≈ 594
 * above, the Revelation block and Jason's heading at
 * r ≈ 655 below — the wreath's outermost reach (r ≈ 548)
 * keeps well inside all of it, and never touches the angels
 * (far outside the ring, at the sheet's corners), the swirls
 * (r ≈ 936), the neatline, or any lettering.
 *
 * STEADY, NOT TWINKLING: the hero's bulbs twinkle; these rest
 * lit. The map already breathes and flows (sea, swirls,
 * lights), and the brief for the wreath was a dressing, not
 * another motion — a steady warm glow keeps the rim calm and
 * costs the phone nothing. Nothing in this component
 * animates, so prefers-reduced-motion has nothing to still.
 *
 * Every placement is computed once, at module scope, from
 * fixed seeds — the server and the browser draw the identical
 * wreath, and it never shifts between visits. Everything is
 * drawn, nothing fetched: no canvas, no libraries, no images.
 */

// A small fixed-seed generator — the same LCG the hero's
// dressing uses: the same sequence on the server, on the
// client, and on every visit.
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The geometry space: 1160 × 1160, centre (580, 580), one
// unit = one disc unit (the disc's own 1000-unit viewBox sits
// centred inside it, its face edge at r = 497). The ring's
// heart: r = 524, on the ice band's outer half — far enough
// out that the garland's whole body rests on the wall and the
// rim's side wall beyond it, and not one puff crosses the
// face edge onto land or sea (the fullest puff's inner edge
// measures r = 497.2; see the seat note in the header).
const SPACE = 1160;
const CENTER = SPACE / 2;
const RING_R = 524;

interface RingPuff {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rot: number;
  fill: string;
}

// The garland is built in three layers of puffs — a dark back
// layer for depth, a mid layer for the body, a lighter front
// layer for the lit surface — the hero garland's own palettes.
// Each puff lies along the ring's tangent, jittered by the
// seed so the ring is grown, not stamped; a slow fullness
// wave around the circle keeps it from reading as a uniform
// donut — fuller here, a touch thinner there, as a real
// wreath hangs.
const WREATH_LAYERS: {
  count: number;
  rOff: number;
  base: number;
  phase: number;
  palette: string[];
}[] = [
  { count: 42, rOff: -4, base: 30, phase: 0.0, palette: ["#112c1b", "#173d24", "#1a4527"] },
  { count: 46, rOff: 0, base: 25, phase: 2.1, palette: ["#1e5230", "#256b3a", "#2a7440"] },
  { count: 46, rOff: 5, base: 19, phase: 4.2, palette: ["#2f7a44", "#3c9153", "#49a35f"] },
];

const WREATH_PUFFS: RingPuff[][] = (() => {
  const rnd = seeded(20261214);
  return WREATH_LAYERS.map((layer) =>
    Array.from({ length: layer.count }, (_, i) => {
      const theta =
        ((i + 0.5) / layer.count) * Math.PI * 2 + (rnd() - 0.5) * 0.05;
      const full =
        0.62 + 0.5 * (0.5 + 0.5 * Math.sin(theta * 3 + layer.phase));
      const rx = layer.base * full * (0.85 + rnd() * 0.3);
      const r = RING_R + layer.rOff + (rnd() - 0.5) * 5;
      return {
        x: CENTER + r * Math.cos(theta),
        y: CENTER + r * Math.sin(theta),
        rx,
        ry: rx * 0.5,
        rot: (theta * 180) / Math.PI + 90 + (rnd() - 0.5) * 28,
        fill: layer.palette[Math.floor(rnd() * layer.palette.length)],
      };
    }),
  );
})();

// The needle texture: short strokes fanning outward from the
// front puffs — on a wreath the needles spill over the rim's
// outer edge — gathered into one path. Their stroke width is
// non-scaling, so the needles stay fine at every width, the
// hero garland's own treatment.
const NEEDLE_PATH: string = (() => {
  const rnd = seeded(20261215);
  const parts: string[] = [];
  for (const p of WREATH_PUFFS[2]) {
    const radial = Math.atan2(p.y - CENTER, p.x - CENTER);
    for (const spread of [-26, 0, 26]) {
      const a = radial + (spread * Math.PI) / 180 + (rnd() - 0.5) * 0.12;
      const len = 11 + rnd() * 5;
      const x1 = p.x + Math.cos(radial) * 2;
      const y1 = p.y + Math.sin(radial) * 2;
      parts.push(
        `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${(x1 + Math.cos(a) * len).toFixed(1)} ${(y1 + Math.sin(a) * len).toFixed(1)}`,
      );
    }
  }
  return parts.join(" ");
})();

// The bulbs — twenty-six around the ring, seated a little
// outboard in the front of the greenery, each in a dark
// socket, each with a steady warm glow (see the note above:
// these rest lit; they do not twinkle).
interface RingBulb {
  x: number;
  y: number;
  rot: number;
}

const WREATH_BULBS: RingBulb[] = (() => {
  const rnd = seeded(20261216);
  return Array.from({ length: 26 }, (_, i) => {
    const theta = ((i + 0.5) / 26) * Math.PI * 2 + (rnd() - 0.5) * 0.09;
    const r = RING_R + 3 + (rnd() - 0.5) * 4;
    return {
      x: CENTER + r * Math.cos(theta),
      y: CENTER + r * Math.sin(theta),
      rot: (theta * 180) / Math.PI + 90,
    };
  });
})();

// Pinecones and berry clusters, sparse around the ring — six
// cones, nine clusters — tucked at the front layer's outer
// edge, in the hero garland's own drawn forms. A cone hangs
// from its stem: on the ring its stem turns toward the disc's
// heart and its body outward, the way a cone nestles in a
// wreath's greenery.
interface RingAccent {
  x: number;
  y: number;
  rot: number;
}

const WREATH_CONES: RingAccent[] = (() => {
  const rnd = seeded(20261217);
  return Array.from({ length: 6 }, (_, i) => {
    const theta = ((i + 0.5) / 6) * Math.PI * 2 + 0.35 + (rnd() - 0.5) * 0.15;
    const r = RING_R + 9;
    return {
      x: CENTER + r * Math.cos(theta),
      y: CENTER + r * Math.sin(theta),
      rot: (theta * 180) / Math.PI - 90 + (rnd() - 0.5) * 20,
    };
  });
})();

const WREATH_BERRIES: RingAccent[] = (() => {
  const rnd = seeded(20261218);
  return Array.from({ length: 9 }, (_, i) => {
    const theta = ((i + 0.5) / 9) * Math.PI * 2 + 0.12 + (rnd() - 0.5) * 0.12;
    const r = RING_R + 6;
    return {
      x: CENTER + r * Math.cos(theta),
      y: CENTER + r * Math.sin(theta),
      rot: (theta * 180) / Math.PI + 90 + (rnd() - 0.5) * 30,
    };
  });
})();

// The hero garland's pinecone, in its own 34 × 44 space —
// drawn here under a transform that seats it on the ring.
function PineconeArt() {
  return (
    <g fill="none">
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
    </g>
  );
}

// The hero garland's berry cluster, in its own 30 × 26 space.
function BerryArt() {
  return (
    <g fill="none">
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
    </g>
  );
}

export default function MapWreath() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute select-none"
      style={{ left: "-8%", top: "-8%", width: "116%" } as CSSProperties}
    >
      <svg
        className="block w-full"
        viewBox={`0 0 ${SPACE} ${SPACE}`}
        fill="none"
        focusable="false"
      >
        <defs>
          <ellipse id="map-wreath-puff" cx="0" cy="0" rx="1" ry="1" />
          <filter
            id="map-wreath-soft"
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
        </defs>
        {/* The wreath's own soft shadow, cast a little outboard
            of the back layer — the depth that lets it sit on
            the rim like a real dressing. Each shadow puff is
            its back-layer puff pushed 7 units outward along
            its own radius. */}
        <g opacity="0.38" filter="url(#map-wreath-soft)">
          {WREATH_PUFFS[0].map((p, i) => {
            const a = Math.atan2(p.y - CENTER, p.x - CENTER);
            return (
              <use
                key={i}
                href="#map-wreath-puff"
                fill="#081c10"
                transform={`translate(${p.x + Math.cos(a) * 7} ${p.y + Math.sin(a) * 7}) rotate(${p.rot}) scale(${p.rx} ${p.ry})`}
              />
            );
          })}
        </g>
        {WREATH_PUFFS.map((layer, li) => (
          <g key={li}>
            {layer.map((p, i) => (
              <use
                key={i}
                href="#map-wreath-puff"
                fill={p.fill}
                transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${p.rx} ${p.ry})`}
              />
            ))}
          </g>
        ))}
        {/* The bulb sockets — a dark seat in the greenery at
            each bulb's place, so the light rests IN the
            garland. */}
        {WREATH_BULBS.map((b, i) => (
          <ellipse
            key={i}
            cx={b.x}
            cy={b.y}
            rx="6"
            ry="4"
            fill="#0b2413"
            opacity="0.85"
            transform={`rotate(${b.rot} ${b.x} ${b.y})`}
          />
        ))}
        <g
          stroke="#57b06c"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.55"
        >
          <path d={NEEDLE_PATH} vectorEffect="non-scaling-stroke" />
        </g>
        {/* The bulbs themselves — a soft halo, a warm body, a
            point of light — steady, resting in the greenery. */}
        {WREATH_BULBS.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y} r="10.5" fill="#e4b95c" opacity="0.20" />
            <circle cx={b.x} cy={b.y} r="5.5" fill="#e4b95c" opacity="0.28" />
            <circle cx={b.x} cy={b.y} r="3.1" fill="#f2cd72" />
            <circle cx={b.x - 1} cy={b.y - 1} r="1.1" fill="#fff3c4" opacity="0.9" />
          </g>
        ))}
        {WREATH_CONES.map((c, i) => (
          <g
            key={i}
            transform={`translate(${c.x} ${c.y}) rotate(${c.rot}) scale(0.62) translate(-17 -22)`}
          >
            <PineconeArt />
          </g>
        ))}
        {WREATH_BERRIES.map((c, i) => (
          <g
            key={i}
            transform={`translate(${c.x} ${c.y}) rotate(${c.rot}) scale(0.85) translate(-15 -13)`}
          >
            <BerryArt />
          </g>
        ))}
      </svg>
    </div>
  );
}
