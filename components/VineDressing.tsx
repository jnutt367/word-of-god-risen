"use client";

/**
 * Year-round hero dressing (Jason, Dec 28, 2026): a subtle
 * vine border in deep green and gold along the hero's top edge,
 * in the TruVINE realistic illustrated border style (see
 * ~/workspace/truvine-shorts/brand/REALISTIC-ILLUSTRATED-BORDER-STYLE-2026-12-28.md):
 * photographic greenery on transparency, like the crowned
 * Christmas garland (Dec 15, 2026), never flat drawn sprigs.
 * The border sways almost imperceptibly; reduced motion rests it.
 * Replaces the Christmas garland and snowfall after the season;
 * the Christmas films and sections themselves are untouched.
 * Decorative only: aria-hidden, pointer-events-none, and under
 * prefers-reduced-motion the vine rests still. Golden motes live site-wide in
 * components/GoldenMotes.tsx.
 */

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
    </div>
  );
}
