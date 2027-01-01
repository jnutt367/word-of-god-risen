"use client";

/* TV remote navigation (Jason, Dec 26, 2026): on a Fire Stick
 * (Silk) or Google TV browser the little pointer cursor is clunky
 * to aim at small targets. This makes the D-pad the pointer:
 * arrow keys hop a big gold focus ring between controls
 * (spatially — right goes right, down goes down), OK/Enter
 * selects, Back returns. TV browsers are detected by user agent;
 * on any other browser the first arrow-key press turns TV mode
 * on too, so a remote paired to anything just works. ?tv=1
 * forces it (handy for testing), ?tv=0 forces it off. */

import { useEffect, useRef, useState } from "react";

export type Direction = "left" | "right" | "up" | "down";

export interface RectLike {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

/* Fire TV (AFT* model codes, Silk), Android/Google TV, and the
 * common smart-TV browsers. */
export function isTvUserAgent(ua: string): boolean {
  return /AFT[A-Z0-9]|Fire ?TV|Silk\/|Android TV|Google TV|SmartTV|SMART-TV|HbbTV|Tizen|Web0S|webOS|BRAVIA|CrKey|Chromecast|NetCast|Viera|PhilipsTV/i.test(
    ua
  );
}

/* Pick the best next control in a direction: it must lie that
 * way from the current one; nearer wins, and staying in the
 * same row/column counts extra so grids feel natural. */
export function pickNextIndex(
  current: RectLike,
  candidates: RectLike[],
  dir: Direction
): number {
  const cx = (current.left + current.right) / 2;
  const cy = (current.top + current.bottom) / 2;
  let best = -1;
  let bestScore = Infinity;
  candidates.forEach((r, i) => {
    if (r.width <= 0 || r.height <= 0) return;
    const x = (r.left + r.right) / 2;
    const y = (r.top + r.bottom) / 2;
    const dx = x - cx;
    const dy = y - cy;
    let primary: number;
    let cross: number;
    if (dir === "right") {
      if (r.left < current.right - 4 || dx <= 0) return;
      primary = r.left - current.right;
      cross = Math.abs(dy);
    } else if (dir === "left") {
      if (r.right > current.left + 4 || dx >= 0) return;
      primary = current.left - r.right;
      cross = Math.abs(dy);
    } else if (dir === "down") {
      if (r.top < current.bottom - 4 || dy <= 0) return;
      primary = r.top - current.bottom;
      cross = Math.abs(dx);
    } else {
      if (r.bottom > current.top + 4 || dy >= 0) return;
      primary = current.top - r.bottom;
      cross = Math.abs(dx);
    }
    const score = Math.max(primary, 0) + cross * 2.5;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, video[controls], [tabindex]:not([tabindex="-1"]), [role="button"]:not([aria-disabled="true"])';

/* Light on weak TV browsers: no getComputedStyle sweep (that
 * forced a style recalc per control on every arrow press and
 * could freeze Silk/Google TV). Rects only, and only controls
 * within about a screen of the viewport are candidates. */
let cacheAt = 0;
let cacheEntries: { el: HTMLElement; rect: RectLike }[] = [];
/* Fire Stick pass (Jason, Jan 1, 2027): rects are cached WITH
 * the elements for 800ms. Before, every arrow press re-measured
 * every candidate (getBoundingClientRect forces layout on
 * Silk), so holding the D-pad queued layout work faster than
 * the TV could finish it — the clunk Jason felt. Scroll/resize
 * invalidate; focusEl's own scroll invalidates too. */
function visibleFocusableEntries(): { el: HTMLElement; rect: RectLike }[] {
  const now = performance.now();
  if (now - cacheAt < 800 && cacheEntries.length) return cacheEntries;
  const vh = window.innerHeight || 800;
  const els = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE));
  cacheEntries = [];
  for (const el of els) {
    if (el.closest('[hidden], [aria-hidden="true"]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.bottom > -vh && r.top < vh * 2) {
      cacheEntries.push({
        el,
        rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height },
      });
    }
  }
  cacheAt = now;
  return cacheEntries;
}
function visibleFocusables(): HTMLElement[] {
  return visibleFocusableEntries().map((e) => e.el);
}
export function selectableFrom(target: EventTarget | null): HTMLElement | null {
  const el = target as HTMLElement | null;
  return el?.closest?.<HTMLElement>(FOCUSABLE) ?? null;
}

function focusEl(el: HTMLElement) {
  el.focus({ preventScroll: true });
  const r = el.getBoundingClientRect();
  /* Instant, minimal scroll only when off-screen — smooth
   * centering on every press is what made the TV feel frozen. */
  if (r.top < 80 || r.bottom > window.innerHeight - 40) {
    el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" });
    cacheAt = 0;
  }
}

/* First sensible landing spot. A page may name its landing
 * control outright with data-tv-landing-focus — TruVINE TV
 * names the hero Play button, so opening the TV lands the gold
 * ring right there on the hero (Jason, Dec 28, 2026: "can we
 * make that be where I land when I open the TV"). Otherwise the
 * first control in <main> (Listen / first chapter), else the
 * first anywhere. */
export function landingFocusEl(all: HTMLElement[]): HTMLElement | null {
  const named = all.find((el) => el.hasAttribute("data-tv-landing-focus"));
  if (named) return named;
  const inMain = all.filter((el) => el.closest("main"));
  const pool = inMain.length ? inMain : all;
  if (!pool.length) return null;
  pool.sort((a, b) => {
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    return ra.top - rb.top || ra.left - rb.left;
  });
  return pool[0];
}
function focusFirst() {
  const el = landingFocusEl(visibleFocusables());
  if (el) focusEl(el);
}

const ARROWS: Record<string, Direction> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
};

export default function TvRemoteNav() {
  const [tvMode, setTvMode] = useState(false);
  const [hint, setHint] = useState(false);
  const hintTimer = useRef<number | undefined>(undefined);
  const tvRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get("tv");
    if (forced === "0") return;

    const showHint = () => {
      setHint(true);
      window.clearTimeout(hintTimer.current);
      hintTimer.current = window.setTimeout(() => setHint(false), 9000);
    };

    const enable = (focusNow: boolean) => {
      if (tvRef.current) return;
      tvRef.current = true;
      document.documentElement.classList.add("tv-mode");
      setTvMode(true);
      showHint();
      if (focusNow) window.setTimeout(focusFirst, 350);
    };

    if (forced === "1" || isTvUserAgent(navigator.userAgent)) enable(true);

    let lastPath = window.location.pathname;
    const pathWatch = window.setInterval(() => {
      if (window.location.pathname !== lastPath) {
        lastPath = window.location.pathname;
        if (tvRef.current) window.setTimeout(focusFirst, 350);
      }
    }, 1500);

    let lastArrow = 0;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          (target.tagName === "INPUT" &&
            !["button", "submit", "checkbox", "radio"].includes(
              (target as HTMLInputElement).type
            )));

      const dir = ARROWS[e.key];
      if (dir) {
        if (typing) return; // let text fields keep their arrows
        /* Inside an open film, Left/Right seek 10s (YouTube-style,
         * Jason Dec 31, 2026) — the player owns those two keys;
         * Up/Down still move the gold ring between controls. */
        if ((dir === "left" || dir === "right") &&
            document.querySelector("[data-tv-seek-controls]")) return;
        e.preventDefault();
        const now = performance.now();
        if (now - lastArrow < 70) return; // held remote: don't queue work
        lastArrow = now;
        if (!tvRef.current) {
          enable(false);
          focusFirst();
          return;
        }
        const active = document.activeElement as HTMLElement | null;
        const entries = visibleFocusableEntries();
        const activeEntry = entries.find((e) => e.el === active);
        if (!active || active === document.body || !activeEntry) {
          focusFirst();
          return;
        }
        const others = entries.filter((e) => e.el !== active);
        const idx = pickNextIndex(
          activeEntry.rect,
          others.map((e) => e.rect),
          dir
        );
        if (idx >= 0) focusEl(others[idx].el);
        else if (dir === "down" || dir === "up") {
          /* Nothing that way is focusable (long reading text):
             scroll the page so the Word itself moves. */
          window.scrollBy({
            top: (dir === "down" ? 1 : -1) * window.innerHeight * 0.8,
            behavior: "auto",
          });
        }
        return;
      }

      if (!tvRef.current) return;

      if (e.key === "Enter" || e.key === " ") {
        const active = document.activeElement as HTMLElement | null;
        /* Links and buttons activate natively; plain focusable
         * elements (role=button / tabindex) need the click. */
        if (
          active &&
          active !== document.body &&
          !["A", "BUTTON", "INPUT", "SELECT", "TEXTAREA", "SUMMARY"].includes(
            active.tagName
          )
        ) {
          e.preventDefault();
          active.click();
        }
        return;
      }

      if (["BrowserBack", "GoBack", "XF86Back"].includes(e.key)) {
        e.preventDefault();
        window.history.back();
        return;
      }
      if (e.key === "Escape") {
        (document.activeElement as HTMLElement | null)?.blur?.();
        return;
      }
      if (e.key === "PageDown" || e.key === "PageUp") {
        e.preventDefault();
        window.scrollBy({
          top: (e.key === "PageDown" ? 1 : -1) * window.innerHeight * 0.85,
          behavior: "auto",
        });
        return;
      }
      /* While a film stands open with our seek controls
       * (Jason, Dec 28, 2026 — fast forward on the TV app),
       * the player owns the remote's media keys; the ambient
       * bed behind it must never be what ⏩ seeks. */
      if (document.querySelector("[data-tv-seek-controls]")) return;
      if (
        ["MediaPlayPause", "MediaPlay", "MediaPause"].includes(e.key)
      ) {
        const media = document.querySelector<HTMLMediaElement>(
          "audio, video"
        );
        if (media) {
          e.preventDefault();
          if (media.paused) void media.play().catch(() => {});
          else media.pause();
        }
        return;
      }
      if (e.key === "MediaFastForward" || e.key === "MediaRewind") {
        const media = document.querySelector<HTMLMediaElement>(
          "audio, video"
        );
        if (media) {
          e.preventDefault();
          media.currentTime += e.key === "MediaFastForward" ? 15 : -15;
        }
      }
    };

    /* Pointer and D-pad share ONE selection: hovering a
     * selectable control with the TV pointer focuses it (gold
     * ring + hand cursor), so it feels selectable and OK
     * presses exactly what the pointer is on. */
    let hovered: HTMLElement | null = null;
    let hoverTimer: number | undefined;
    const onPointerOver = (e: PointerEvent) => {
      if (!tvRef.current) return;
      const el = selectableFrom(e.target);
      if (!el || el === hovered) return;
      hovered = el;
      /* Rest-to-focus (Fire Stick pass): the TV pointer sweeps
       * across many controls; focusing each one churned focus
       * events and previews. Focus lands when the pointer
       * rests 90ms; a click still activates natively. */
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => {
        if (hovered === el && document.activeElement !== el) {
          el.focus({ preventScroll: true });
        }
      }, 90);
    };
    const invalidate = () => { cacheAt = 0; };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerover", onPointerOver, true);
    window.addEventListener("scroll", invalidate, { passive: true, capture: true });
    window.addEventListener("resize", invalidate);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerover", onPointerOver, true);
      window.removeEventListener("scroll", invalidate, { capture: true });
      window.removeEventListener("resize", invalidate);
      window.clearTimeout(hoverTimer);
      window.clearInterval(pathWatch);
      window.clearTimeout(hintTimer.current);
    };
  }, []);

  if (!tvMode || !hint) return null;
  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-gold-400/60 bg-vineyard-900/95 px-6 py-3 text-lg font-semibold text-cream-100 shadow-2xl"
    >
      📺 Remote: arrows move · OK selects · in a film ← → seek 10s · Back returns
    </div>
  );
}
