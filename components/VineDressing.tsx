"use client";

/**
 * Year-round hero dressing (Jason, Dec 28, 2026): golden light
 * motes drifting slowly upward, like light rising, and a subtle
 * vine border in deep green and gold along the hero's top edge,
 * in the TruVINE realistic illustrated border style (see
 * ~/workspace/truvine-shorts/brand/REALISTIC-ILLUSTRATED-BORDER-STYLE-2026-12-28.md):
 * photographic greenery on transparency, like the crowned
 * Christmas garland (Dec 15, 2026), never flat drawn sprigs.
 * The border sways almost imperceptibly; reduced motion rests it.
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

export default function VineDressing() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {/* Realistic illustrated vine: one photographic strip on
          transparency across the top edge, wide three-seat tile
          on desktop, single seat on phones so leaves stay
          readable. Gentle sway only; aria-hidden decoration. */}
      <picture>
        <source media="(max-width: 767px)" srcSet="/images/hero-vine-realistic-mobile-2026-12-28.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element -- graded photographic still; optimizer would recompress leaf detail */}
        <img src="/images/hero-vine-realistic-wide-2026-12-28.webp" alt="" aria-hidden="true" draggable={false} className="vine-border-sway absolute inset-x-0 top-0 block h-auto w-full select-none" />
      </picture>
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
