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

function visibleFocusables(): HTMLElement[] {
  const els = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE));
  return els.filter((el) => {
    if (el.closest('[hidden], [aria-hidden="true"]')) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden";
  });
}

function focusEl(el: HTMLElement) {
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
}

/* First sensible landing spot: the first control in <main>
 * (Listen / first chapter), else the first anywhere. */
function focusFirst() {
  const all = visibleFocusables();
  const inMain = all.filter((el) => el.closest("main"));
  const pool = inMain.length ? inMain : all;
  if (!pool.length) return;
  pool.sort((a, b) => {
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    return ra.top - rb.top || ra.left - rb.left;
  });
  focusEl(pool[0]);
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
    }, 600);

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
        e.preventDefault();
        if (!tvRef.current) {
          enable(false);
          focusFirst();
          return;
        }
        showHint();
        const active = document.activeElement as HTMLElement | null;
        const all = visibleFocusables();
        if (!active || active === document.body || !all.includes(active)) {
          focusFirst();
          return;
        }
        const others = all.filter((el) => el !== active);
        const idx = pickNextIndex(
          active.getBoundingClientRect(),
          others.map((el) => el.getBoundingClientRect()),
          dir
        );
        if (idx >= 0) focusEl(others[idx]);
        else if (dir === "down" || dir === "up") {
          /* Nothing that way is focusable (long reading text):
             scroll the page so the Word itself moves. */
          window.scrollBy({
            top: (dir === "down" ? 1 : -1) * window.innerHeight * 0.8,
            behavior: "smooth",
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
          behavior: "smooth",
        });
        return;
      }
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

    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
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
      📺 Remote: arrows move · OK selects · Back returns
    </div>
  );
}
