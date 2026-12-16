"use client";

import { ViewTransition } from "react";
import { usePathname } from "next/navigation";

/**
 * PageTransition — the app's one page-change motion (Jason, Dec 15, 2026:
 * "great transitioning animations … anytime someone navigates into or
 * out of a page").
 *
 * Every internal navigation — home, book, chapter, /vine, everywhere —
 * now speaks the same quiet language: the old page fades out quickly
 * (150ms), the new page fades in (~300ms) while rising a few pixels and
 * settling, eased, never bouncy, nothing looping. It is built on React's
 * <ViewTransition> (the route this Next version's own guide prescribes),
 * so the browser composites snapshots with transform/opacity only — no
 * layout work, no added dependency, and content is interactive
 * immediately: the CSS below makes the transition overlay click-through,
 * so the animation decorates the navigation, it never gates it.
 *
 * How it fires: the wrapper lives in the root layout (which persists),
 * keyed by the pathname. A navigation swaps the key, so the old
 * <ViewTransition> unmounts (exit) and the new one mounts (enter) inside
 * the navigation's own transition. `default="none"` keeps unrelated
 * in-page updates (Suspense reveals, state changes) from ever fading
 * the whole page — only true page changes animate.
 *
 * House Sound safety: this wraps ONLY the page children inside <main>.
 * <HouseSound /> is a sibling in the root layout and is never inside
 * this subtree, so the bed + pulse are never unmounted, re-created, or
 * re-rendered by a page change — they play straight through navigation,
 * exactly as before. Page-level behaviour (routing, anchors, the
 * chapter players) is untouched: pages mount and unmount on navigation
 * precisely as they did without the wrapper.
 *
 * Reduced motion: readers who ask their device for reduced motion get
 * no movement at all — the media query in globals.css zeroes every
 * view-transition duration, so pages simply change, as they always did.
 */
export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <ViewTransition
      key={pathname}
      enter="page-enter"
      exit="page-exit"
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
