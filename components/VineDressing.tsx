"use client";

/**
 * Year-round hero dressing (Jason, Dec 28, 2026): golden light
 * motes drifting slowly upward, like light rising, and a subtle
 * vine border in deep green and gold along the hero's top edge.
 * Replaces the Christmas garland and snowfall after the season;
 * the Christmas films and sections themselves are untouched.
 * Decorative only: aria-hidden, pointer-events-none, and under
 * prefers-reduced-motion the motes are not shown at all while
 * the vine rests still (see .vine-mote in app/globals.css).
 * Placements are fixed-seed so server and browser agree.
 */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const MOTES = (() => {
  const rnd = seeded(20261228);
  return Array.from({ length: 28 }, () => ({
    left: rnd() * 100,
    size: 2 + rnd() * 3,
    duration: 14 + rnd() * 12,
    delay: -rnd() * 26,
    sway: (rnd() - 0.5) * 44,
    opacity: 0.25 + rnd() * 0.45,
  }));
})();

// One vine sprig: a curling tendril with three leaves, drawn in a
// 120 x 44 space and repeated across the top edge, alternating
// mirrored, deep green leaves with a gold stem.
function Sprig({ flip }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 44"
      className="block h-full w-full"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 6 C 30 16, 55 2, 82 10 C 98 15, 108 10, 120 6"
        stroke="#b98a2f"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M82 10 c 8 2 10 10 4 14 c -5 3 -11 -1 -9 -7"
        stroke="#b98a2f"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      {[
        [22, 10, -28],
        [48, 7, 18],
        [70, 11, -14],
        [102, 8, 24],
      ].map(([x, y, r], i) => (
        <path
          key={i}
          d="M0 0 C 7 -7, 16 -7, 20 0 C 16 7, 7 7, 0 0 Z M1 0 L19 0"
          transform={`translate(${x} ${y}) rotate(${r})`}
          fill={i % 2 ? "#1d4d2b" : "#27663a"}
          stroke="#c9a227"
          strokeWidth="0.7"
          opacity="0.92"
        />
      ))}
      <circle cx="36" cy="14" r="2.4" fill="#d4af37" opacity="0.85" />
      <circle cx="92" cy="13" r="2" fill="#d4af37" opacity="0.75" />
    </svg>
  );
}

export default function VineDressing() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      <div className="absolute inset-x-0 top-0 flex h-9 sm:h-11">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="min-w-0 flex-1">
            <Sprig flip={i % 2 === 1} />
          </div>
        ))}
      </div>
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="vine-mote absolute bottom-0 rounded-full"
          style={
            {
              left: `${m.left}%`,
              width: m.size,
              height: m.size,
              opacity: m.opacity,
              background:
                "radial-gradient(circle, #ffe9a8 0%, #d4af37 55%, transparent 75%)",
              boxShadow: "0 0 8px 2px rgba(212,175,55,0.45)",
              animationDuration: `${m.duration}s`,
              animationDelay: `${m.delay}s`,
              "--vine-sway": `${m.sway}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
