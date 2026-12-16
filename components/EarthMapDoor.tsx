"use client";

import { useEffect, useRef } from "react";
import { announceEarthMapJourney } from "@/lib/earth-map";

/**
 * The hero's Earth Map door (the pill in the doors row) — and the
 * journey it takes (Dec 15, 2026, Jason: "pressing the earth map
 * button no longer takes us anywhere and it needs to take us to
 * the map with great animation effect!").
 *
 * The pill is still a plain anchor to #earth-map — no-JS readers
 * and shared links keep the browser's own jump, and the arrow
 * tour still finds the door by what it IS (a[href="#earth-map"]).
 * With JS, the door drives the trip itself instead of leaving it
 * to the browser's hash scroll:
 *
 * - Teddy steps aside first (the journey bell — Ask Teddy closes
 *   his panel if it stands open, so the welcome never rides over
 *   the arriving map).
 * - The page GLIDES: a requestAnimationFrame ride with a soft
 *   ease-in-out, timed to the distance, that lands with the map
 *   itself (the figure inside the #earth-map card) centred in the
 *   view — the card is taller than any screen, so the map is
 *   what "centred" honestly means.
 * - On arrival the card takes focus (it wears tabIndex={-1}) so
 *   keyboard and screen-reader readers land where their eyes do,
 *   and the card breathes ONCE — the .earth-map-arrive glow in
 *   app/globals.css — then rests. Nothing loops, nothing flashes.
 * - The reader always owns the page: a wheel turn, a touch, a
 *   press or a key mid-glide cancels the ride where it stands.
 * - Reduced motion (the house rule): no glide, no breath — a
 *   plain jump to the same centred landing, with the same focus.
 *
 * The URL keeps its #earth-map hash (history.pushState), so the
 * trip stays shareable and the back button stays honest.
 */

const TARGET_ID = "earth-map";
const ARRIVE_CLASS = "earth-map-arrive";
const ARRIVE_MS = 2000; // a breath longer than the 1.9s animation

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function EarthMapDoor() {
  const rafRef = useRef(0);
  const settleRef = useRef(0);

  /* A door unmounted mid-glide leaves nothing running. */
  useEffect(() => {
    const raf = rafRef;
    const settle = settleRef;
    return () => {
      cancelAnimationFrame(raf.current);
      window.clearTimeout(settle.current);
    };
  }, []);

  const journey = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(TARGET_ID);
    if (!target) return; // no card on this page — the anchor's own jump stands
    e.preventDefault();

    // Teddy steps aside before the road is travelled.
    announceEarthMapJourney();

    if (window.location.hash !== `#${TARGET_ID}`) {
      try {
        window.history.pushState(null, "", `#${TARGET_ID}`);
      } catch {
        /* a browser that refuses keeps its old hash — the trip still runs */
      }
    }

    // The landing: the map figure centred in the view (the card
    // is taller than the screen; the figure is the map itself).
    const figure = target.querySelector("figure");
    const anchorEl = figure ?? target;
    const rect = anchorEl.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const dest = Math.min(
      maxScroll,
      Math.max(0, docTop + rect.height / 2 - window.innerHeight / 2)
    );

    const arrive = () => {
      // Land focus where the eye lands (the card is tabIndex={-1}).
      try {
        target.focus({ preventScroll: true });
      } catch {
        target.focus();
      }
      // One gentle breath, then rest.
      target.classList.remove(ARRIVE_CLASS);
      // Restart the animation even on a second press in a row.
      void target.offsetWidth;
      target.classList.add(ARRIVE_CLASS);
      window.clearTimeout(settleRef.current);
      settleRef.current = window.setTimeout(
        () => target.classList.remove(ARRIVE_CLASS),
        ARRIVE_MS
      );
    };

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const startY = window.scrollY;
    if (reduced || Math.abs(dest - startY) < 2) {
      window.scrollTo(0, dest);
      arrive();
      return;
    }

    // The glide. The page's own CSS smooth-scroll would animate
    // every step a second time, so it rests for the ride and is
    // handed back untouched at the end.
    const root = document.documentElement;
    const priorBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    const distance = dest - startY;
    const duration = Math.min(
      1500,
      Math.max(650, 500 + Math.abs(distance) * 0.55)
    );
    const t0 = performance.now();
    let done = false;

    const cancel = () => finish(false);
    const finish = (landed: boolean) => {
      if (done) return;
      done = true;
      cancelAnimationFrame(rafRef.current);
      root.style.scrollBehavior = priorBehavior;
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchmove", cancel);
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("keydown", cancel);
      if (landed) arrive();
    };
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchmove", cancel, { passive: true });
    window.addEventListener("pointerdown", cancel);
    window.addEventListener("keydown", cancel);

    const step = (now: number) => {
      if (done) return;
      const t = Math.min(1, (now - t0) / duration);
      window.scrollTo(0, startY + distance * easeInOutCubic(t));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        finish(true);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  return (
    <a
      href="#earth-map"
      onClick={journey}
      className="relative rounded-full border border-cream-100/25 px-4 py-2.5 text-sm font-semibold text-cream-100 transition-colors hover:border-gold-400 hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
    >
      {/* The legend in miniature (Jason, Nov 2, 2026):
          six little dots ride the pill's top rim in the
          Earth map legend's own colors — gold for the
          Word read or heard, the same gold dimmed to an
          ember for the app opened, green for a book
          finished, purple for still knocking, warm red
          for kindled, and the watch trace's blue for a
          video watched (the hundredfold's gold ring is
          the first gold again, so six dots carry all
          seven marks). A wordless signal that the map
          has lights on it. Decorative only — the pill's
          name already says Earth Map. */}
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-0 flex -translate-x-1/2 -translate-y-1/2 gap-[5px]"
      >
        <span className="h-[5px] w-[5px] rounded-full shadow-[0_0_0_1px_rgba(9,12,19,0.45)]" style={{ backgroundColor: "#e4b95c" }} />
        <span className="h-[5px] w-[5px] rounded-full shadow-[0_0_0_1px_rgba(9,12,19,0.45)]" style={{ backgroundColor: "#e4b95c", opacity: 0.45 }} />
        <span className="h-[5px] w-[5px] rounded-full shadow-[0_0_0_1px_rgba(9,12,19,0.45)]" style={{ backgroundColor: "#94c64a" }} />
        <span className="h-[5px] w-[5px] rounded-full shadow-[0_0_0_1px_rgba(9,12,19,0.45)]" style={{ backgroundColor: "#a855f7" }} />
        <span className="h-[5px] w-[5px] rounded-full shadow-[0_0_0_1px_rgba(9,12,19,0.45)]" style={{ backgroundColor: "#d9482f" }} />
        <span className="h-[5px] w-[5px] rounded-full shadow-[0_0_0_1px_rgba(9,12,19,0.45)]" style={{ backgroundColor: "#8fd8ff" }} />
      </span>
      Earth Map
    </a>
  );
}
