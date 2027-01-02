"use client";

/* TV remote navigation (Jason, Dec 26, 2026; no-cursor ruling
 * Jan 1, 2027, noticing YouTube): on a Fire Stick (Silk) or
 * Google TV browser there is NO cursor — the D-pad is the
 * pointer and the gold focus ring is the only selection:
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
  return /AFT[A-Z0-9]|Fire ?TV|Silk|Android TV|Google TV|SmartTV|SMART-TV|HbbTV|Tizen|Web0S|webOS|BRAVIA|CrKey|Chromecast|NetCast|Viera|PhilipsTV/i.test(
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
  if (
    r.top < 80 ||
    r.bottom > window.innerHeight - 40 ||
    r.left < 40 ||
    r.right > window.innerWidth - 40
  ) {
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

/* Card overlays (Details / heart / Read-along) sit INSIDE the
 * card, so pure spatial math can never reach them from the
 * card itself. YouTube-style: Down from a card steps onto its
 * Details word, Left/Right walk the card's own overlays, Up
 * returns to the card, and Down again leaves for the next
 * shelf. Shelf paging arrows never enter the D-pad path. */
function cardOverlaysOf(el: HTMLElement): HTMLElement[] {
  const wrap = el.parentElement;
  if (!wrap) return [];
  return Array.from(
    wrap.querySelectorAll<HTMLElement>(":scope > .tv-card-overlay-btn")
  );
}
function cardMainOf(el: HTMLElement): HTMLElement | null {
  const wrap = el.parentElement;
  if (!wrap) return null;
  return (
    Array.from(wrap.children).find(
      (c): c is HTMLElement =>
        c instanceof HTMLElement &&
        !c.classList.contains("tv-card-overlay-btn") &&
        c.matches(FOCUSABLE)
    ) ?? null
  );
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

    /* Some Silk builds report a plain Android UA with no TV
     * tokens. A large screen, Android, and NO touch points is
     * a TV stick, not a tablet — treat it as TV too, or the
     * ring never appears and Silk's cursor just scrolls the
     * page (Jason, Jan 1, 2027: "mine still has the cursor
     * that scrolls up and down instead of flipping card to
     * card"). */
    const androidNoTouchTv =
      /Android/i.test(navigator.userAgent) &&
      navigator.maxTouchPoints === 0 &&
      window.innerWidth >= 1280;
    if (forced === "1" || isTvUserAgent(navigator.userAgent) || androidNoTouchTv)
      enable(true);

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

      /* Some TV browsers send only keyCode/which, no e.key. */
      const dir =
        ARROWS[e.key] ??
        ({ 37: "left", 38: "up", 39: "right", 40: "down" } as Record<
          number,
          Direction
        >)[e.keyCode || e.which];
      if (dir) {
        /* Text fields keep Left/Right (caret); a one-line search
         * field still lets Up/Down carry the ring away, so the
         * remote is never trapped in Search. */
        if (typing) {
          const oneLine =
            target?.tagName === "INPUT" &&
            ["search", "text", "email", "url", "tel"].includes(
              (target as HTMLInputElement).type
            );
          if (!oneLine || dir === "left" || dir === "right") return;
        }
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
        /* Card overlay steps (see cardOverlaysOf): Down from a
         * card onto its Details, Up from an overlay back to the
         * card, Left/Right across the card's own overlays. */
        const isOverlay = active.classList.contains("tv-card-overlay-btn");
        if (isOverlay && dir === "up") {
          const main = cardMainOf(active);
          if (main) { focusEl(main); return; }
        }
        if (!isOverlay && dir === "down") {
          const overlays = cardOverlaysOf(active);
          const details = overlays.find((o) =>
            o.hasAttribute("data-tv-details")
          );
          if (details) { focusEl(details); return; }
        }
        if (isOverlay && (dir === "left" || dir === "right")) {
          const sibs = cardOverlaysOf(active).filter((o) => o !== active);
          const ax = activeEntry.rect.left + activeEntry.rect.width / 2;
          const ay = activeEntry.rect.top + activeEntry.rect.height / 2;
          const side = sibs
            .map((o) => ({ o, r: o.getBoundingClientRect() }))
            .filter(({ r }) =>
              dir === "left"
                ? r.left + r.width / 2 < ax - 10
                : r.left + r.width / 2 > ax + 10
            )
            .sort(
              (a, b) =>
                Math.abs(a.r.top + a.r.height / 2 - ay) -
                Math.abs(b.r.top + b.r.height / 2 - ay)
            );
          if (side.length) { focusEl(side[0].o); return; }
        }
        /* Spatial candidates exclude card overlays and shelf
         * arrows: Left/Right walk card to card along the shelf,
         * Up/Down walk shelf to shelf, never landing on a
         * paging arrow or another card's heart. */
        const others = entries.filter(
          (e) =>
            e.el !== active &&
            !e.el.classList.contains("tv-card-overlay-btn") &&
            !e.el.classList.contains("tv-shelf-arrow")
        );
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

      if (["Enter", " ", "Select", "OK"].includes(e.key)) {
        const active = document.activeElement as HTMLElement | null;
        /* Links and buttons activate natively; plain focusable
         * elements (role=button / tabindex) need the click. */
        const nativeTag = [
          "A",
          "BUTTON",
          "INPUT",
          "SELECT",
          "TEXTAREA",
          "SUMMARY",
        ].includes(active?.tagName ?? "");
        if (
          active &&
          active !== document.body &&
          (e.key === "Select" ||
            e.key === "OK" ||
            (e.key !== " " && !nativeTag))
        ) {
          e.preventDefault();
          active.click();
        }
        return;
      }

      if (["BrowserBack", "GoBack", "XF86Back", "Back"].includes(e.key)) {
        e.preventDefault();
        window.history.back();
        return;
      }
      if (e.key === "Escape") {
        /* An open dialog (film / Details / shortcuts) owns
         * Escape and closes itself, returning focus. Typing
         * blurs out of the field. Anywhere else Escape is the
         * remote's Back: one level up. */
        if (document.querySelector('[role="dialog"][aria-modal="true"]'))
          return;
        e.preventDefault();
        if (typing) {
          (document.activeElement as HTMLElement | null)?.blur?.();
          focusFirst();
        } else {
          window.history.back();
        }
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

    /* Silk cursor mode (Jason, Jan 1, 2027): in Silk's default
     * cursor navigation the D-pad moves Silk's own cursor and
     * the page may never receive arrow keydowns — the cursor
     * just scrolls the page up and down. The page cannot hide
     * Silk's browser-chrome cursor or switch Silk to spatial
     * navigation (that arrowhead toggle lives in Silk's own
     * bar), but it CAN make the gold ring follow the cursor:
     * as the cursor crosses onto a card, the ring flips to
     * that card, so selection moves card to card and OK plays
     * the ringed film. Scroll-induced mousemove (same client
     * coords, page moved under a still cursor) is ignored so
     * D-pad spatial navigation is never fought. */
    let lastX = -1;
    let lastY = -1;
    let cursorRaf = 0;
    const onCursorMove = (e: MouseEvent) => {
      if (!tvRef.current) return;
      if (e.clientX === lastX && e.clientY === lastY) return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (cursorRaf) return;
      cursorRaf = window.requestAnimationFrame(() => {
        cursorRaf = 0;
        if (!tvRef.current) return;
        if (document.querySelector('[role="dialog"][aria-modal="true"]'))
          return;
        const el = selectableFrom(
          document.elementFromPoint(lastX, lastY)
        );
        if (
          el &&
          el !== document.activeElement &&
          !el.classList.contains("tv-shelf-arrow")
        ) {
          el.focus({ preventScroll: true });
        }
      });
    };
    const invalidate = () => { cacheAt = 0; };
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("mousemove", onCursorMove, { passive: true });
    window.addEventListener("scroll", invalidate, { passive: true, capture: true });
    window.addEventListener("resize", invalidate);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("mousemove", onCursorMove);
      if (cursorRaf) window.cancelAnimationFrame(cursorRaf);
      window.removeEventListener("scroll", invalidate, { capture: true });
      window.removeEventListener("resize", invalidate);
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
      📺 Remote: arrows move the gold ring · OK selects · in a film ← → seek 10s · Back returns
    </div>
  );
}
