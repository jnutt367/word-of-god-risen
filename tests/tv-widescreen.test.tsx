/* DOM test: widescreen plays inside the app on TV (Dec 27, 2026).
 * Run: npx tsx --import ./tests/setup-dom.ts tests/tv-widescreen.test.tsx
 */
import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";
// next/link wants `self` + IntersectionObserver; jsdom lacks both.
(globalThis as Record<string, unknown>).self = globalThis;
(globalThis as Record<string, unknown>).IntersectionObserver = class {
  observe() {} unobserve() {} disconnect() {}
};


let passed = 0;
let failed = 0;
function check(name: string, cond: boolean) {
  if (cond) { passed++; console.log(`  PASS ${name}`); }
  else { failed++; console.log(`  FAIL ${name}`); }
}
async function render(el: React.ReactElement) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => root.render(el));
  return { host, root };
}

async function main() {
  const { default: TvHubShelves } = await import("../components/TvHubShelves");
  const { default: CastToTv } = await import("../components/CastToTv");
  const { default: WatchCard } = await import("../components/WatchCard");
  // Hub film card is a button that opens the in-app player, not a
  // link away to YouTube.
  const hub = await render(
    <TvHubShelves shelves={[{ heading: "Films", cards: [
      { videoId: "JD9W1_gy0Hw", title: "Behold the Earth", note: "Widescreen" },
      { videoId: "utdU-RAgEik", vertical: true, title: "Luke 1 Short", note: "Short" },
      { href: "/book/john/0", title: "John 1", note: "chapter" },
    ] }]} />
  );
  const playBtn = hub.host.querySelector(
    'button[aria-label="Play here in the app — Behold the Earth"]'
  ) as HTMLButtonElement | null;
  check("hub widescreen card is an in-app play button", !!playBtn);
  check("all hub card media uniform 16:9 (no portrait heights)",
    hub.host.querySelectorAll(".aspect-video").length >= 3 &&
    !hub.host.querySelector('[class*="aspect-[2/3]"]'));
  check("hub film card is not a YouTube link",
    !hub.host.querySelector('a[href*="youtube.com/watch"]'));
  await act(async () => playBtn?.click());
  check("in-app player dialog opens",
    !!document.querySelector('[role="dialog"][aria-modal="true"]'));
  check("dialog carries tv sizing class",
    !!document.querySelector(".video-choice-dialog"));
  check("Open in YouTube offered beside player",
    !!document.querySelector('a[href="https://www.youtube.com/watch?v=JD9W1_gy0Hw"]'));
  // Remote Back = popstate closes the film, stays in app.
  await act(async () => {
    window.dispatchEvent(new window.PopStateEvent("popstate"));
  });
  check("Back (popstate) closes player",
    !document.querySelector('[role="dialog"][aria-modal="true"]'));
  await act(async () => hub.root.unmount());

  // Hero Play (Jason, Dec 27: "you cannot press play ... it just
  // does nothing"): the shelves wrapper's transparent 60svh top
  // padding overlays the hero, so it must be pointer-events-none
  // with each row re-enabling events — jsdom has no hit testing,
  // so the classes ARE the regression guard, plus the click path.
  const heroHub = await render(
    <TvHubShelves
      hero={[{ videoId: "rXzcTiryNhk", thumb: "/images/hero-enoch-angels.jpg", title: "The Blessing of Enoch — 1 Enoch 1", note: "Widescreen" }]}
      shelves={[{ heading: "Films", cards: [
        { videoId: "-Z8JhsXdHKs", title: "Behold the Earth", note: "Widescreen" },
      ] }]}
    />
  );
  const shelvesWrap = heroHub.host.querySelector(
    '[data-shelves-over-hero-lower-third="true"]'
  );
  check("shelves wrapper lets hero clicks fall through",
    !!shelvesWrap?.classList.contains("pointer-events-none"));
  check("shelf row re-enables pointer events for its cards",
    !!shelvesWrap?.querySelector("section.pointer-events-auto"));
  const heroPlay = heroHub.host.querySelector(
    'button[aria-label="Play here in the hero — The Blessing of Enoch — 1 Enoch 1"]'
  ) as HTMLButtonElement | null;
  check("hero Play button stands", !!heroPlay);
  check("hero Play is the named landing focus",
    heroPlay?.getAttribute("data-tv-landing-focus") === "true");
  await act(async () => heroPlay?.click());
  // Jason, Dec 28: the hero film plays RIGHT THERE in the hero —
  // in-place player inside the hero section, no pop-out dialog.
  const heroPlayer = heroHub.host.querySelector('[data-tv-hero-player="in-place"]');
  check("hero Play plays in place in the hero, no dialog",
    !!heroPlayer &&
    !!heroPlayer.closest('[data-tv-hero="true"]') &&
    !document.querySelector('[role="dialog"][aria-modal="true"]'));
  check("Open in YouTube offered beside hero player",
    !!heroPlayer?.querySelector('a[href="https://www.youtube.com/watch?v=rXzcTiryNhk"]'));
  await act(async () => {
    window.dispatchEvent(new window.PopStateEvent("popstate"));
  });
  check("Back (popstate) stops hero film, back to hero art",
    !heroHub.host.querySelector('[data-tv-hero-player="in-place"]') &&
    !!heroHub.host.querySelector('button[data-tv-hero-play="true"]'));
  await act(async () => heroHub.root.unmount());

  // Chapter WatchCard offers widescreen in-app when published.
  const wc = await render(
    <WatchCard videos={[{
      id: "d69_gxK3K5A", title: "Behold the Earth", verse: "1 Enoch 2–4",
      widescreen: { id: "JD9W1_gy0Hw", title: "Behold the Earth (Widescreen)", newVersion: true },
    }]} />
  );
  const wideBtn = Array.from(wc.host.querySelectorAll("button"))
    .find((b) => b.textContent?.includes("Watch widescreen here"));
  check("chapter card offers Watch widescreen here", !!wideBtn);
  await act(async () => (wideBtn as HTMLButtonElement)?.click());
  check("chapter widescreen opens in-app player",
    !!document.querySelector('[role="dialog"][aria-modal="true"]'));
  await act(async () => {
    window.dispatchEvent(new window.PopStateEvent("popstate"));
  });
  await act(async () => wc.root.unmount());

  // Cast default: new-version widescreen wins over the Short.
  const castNew = await render(
    <CastToTv slug="enoch-1" bookTitle="1 Enoch" chapterIdx={1} chapterNum={2}
      film={null}
      videos={[{ id: "d69_gxK3K5A", title: "Behold the Earth", verse: "1 Enoch 2–4",
        widescreen: { id: "JD9W1_gy0Hw", title: "Behold the Earth (Widescreen)", newVersion: true } }]} />
  );
  await act(async () =>
    (castNew.host.querySelector('button[aria-label^="Cast"]') as HTMLButtonElement)?.click());
  check("cast defaults to new-version widescreen",
    !!castNew.host.querySelector('a[href="https://www.youtube.com/watch?v=JD9W1_gy0Hw"]'));
  await act(async () => castNew.root.unmount());

  // Older widescreen: cast defaults to the Short.
  const castOld = await render(
    <CastToTv slug="matthew" bookTitle="Matthew" chapterIdx={1} chapterNum={2}
      film={null}
      videos={[{ id: "kHsZ-nhthV8", title: "The Wise Men", verse: "Matthew 2:1–12",
        widescreen: { id: "9S1TDO7kpGY", title: "The Wise Men (Widescreen)" } }]} />
  );
  await act(async () =>
    (castOld.host.querySelector('button[aria-label^="Cast"]') as HTMLButtonElement)?.click());
  check("cast defaults to Short when widescreen is not new version",
    !!castOld.host.querySelector('a[href="https://www.youtube.com/watch?v=kHsZ-nhthV8"]'));
  await act(async () => castOld.root.unmount());

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
}
void main();
