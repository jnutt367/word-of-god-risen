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
(globalThis as Record<string, unknown>).MutationObserver = class {
  observe() {} disconnect() {} takeRecords() { return []; }
};


// Fake YouTube IFrame API so tests can fire ENDED (end card).
const ytPlayers: any[] = [];
let nextPos = 0; let nextDur = 0;
(globalThis as any).YT = (window as any).YT = {
  PlayerState: { PLAYING: 1, ENDED: 0 },
  Player: class {
    opts: any; iframe = document.createElement("iframe");
    pos = nextPos; dur = nextDur;
    constructor(_el: HTMLElement, opts: any) { this.opts = opts; ytPlayers.push(this); opts.events?.onReady?.({ target: this }); }
    getIframe() { return this.iframe; }
    getCurrentTime() { return this.pos; }
    getDuration() { return this.dur; }
    getPlayerState() { return 1; }
    pauseVideo() {} seekTo() {}
    playVideo() {}
    destroy() {}
  },
};
async function fireEnded(videoId: string) {
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  const player = [...ytPlayers].reverse().find((p) => p.opts.videoId === videoId);
  await act(async () => player?.opts.events?.onStateChange?.({ data: 0 }));
}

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
      hero={[{ videoId: "rXzcTiryNhk", thumb: "/images/hero-enoch-angels.jpg", title: "The Blessing of Enoch — 1 Enoch 1", note: "Widescreen", next: { videoId: "-Z8JhsXdHKs", thumb: "/images/hero-behold-earth.jpg", title: "Behold the Earth — 1 Enoch 2–4", note: "Next in the series" } }]}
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
  // End card (Jason, Dec 28): first Enoch ending offers second,
  // and Play next plays it right here in the hero/in app.
  await fireEnded("rXzcTiryNhk");
  const endCard = heroHub.host.querySelector('[data-tv-end-card="next-in-series"]');
  check("first Enoch end card offers second in app",
    !!endCard && !!endCard.textContent?.includes("Behold the Earth — 1 Enoch 2–4"));
  const nextBtn = endCard?.querySelector('button[data-tv-end-card-next="true"]') as HTMLButtonElement | null;
  check("end card Play next is focused for remote OK", document.activeElement === nextBtn);
  await act(async () => nextBtn?.click());
  check("end card plays second Enoch in hero, no YouTube exit",
    !!heroHub.host.querySelector('[data-tv-hero-player="in-place"] a[href="https://www.youtube.com/watch?v=-Z8JhsXdHKs"]') &&
    !heroHub.host.querySelector('[data-tv-end-card="next-in-series"]'));
  await act(async () => {
    window.dispatchEvent(new window.PopStateEvent("popstate"));
  });
  check("Back (popstate) stops hero film, back to hero art",
    !heroHub.host.querySelector('[data-tv-hero-player="in-place"]') &&
    !!heroHub.host.querySelector('button[data-tv-hero-play="true"]'));
  await act(async () => heroHub.root.unmount());

  // Shelf player carries the same end card: first Enoch card
  // ending offers second and swaps inside the dialog/in app.
  const shelfHub = await render(
    <TvHubShelves shelves={[{ heading: "Films", cards: [
      { videoId: "rXzcTiryNhk", title: "The Blessing of Enoch — 1 Enoch 1", note: "Widescreen", next: { videoId: "-Z8JhsXdHKs", title: "Behold the Earth — 1 Enoch 2–4", note: "Next in the series" } },
    ] }]} />
  );
  await act(async () =>
    (shelfHub.host.querySelector('button[aria-label^="Play here in the app"]') as HTMLButtonElement)?.click());
  await fireEnded("rXzcTiryNhk");
  const shelfNext = document.querySelector('button[data-tv-end-card-next="true"]') as HTMLButtonElement | null;
  check("shelf first Enoch end card offers second", !!shelfNext);
  await act(async () => shelfNext?.click());
  check("shelf end card plays second inside app dialog",
    !!document.querySelector('[role="dialog"] a[href="https://www.youtube.com/watch?v=-Z8JhsXdHKs"]') &&
    !document.querySelector('[data-tv-end-card="next-in-series"]'));
  await act(async () => { window.dispatchEvent(new window.PopStateEvent("popstate")); });
  await act(async () => shelfHub.root.unmount());

  // YouTube end screen cover (Jason's couch photo, Dec 28):
  // YT's card rises at ~2:07 of a 2:21 film, BEFORE ENDED, and
  // carries the family out to YouTube. Our next card must rise
  // in that final stretch instead, shield over the iframe.
  nextPos = 127; nextDur = 141; // 14s remaining, like the photo
  const nearHub = await render(
    <TvHubShelves
      hero={[{ videoId: "rXzcTiryNhk", thumb: "/images/hero-enoch-angels.jpg", title: "The Blessing of Enoch — 1 Enoch 1", note: "Widescreen", next: { videoId: "-Z8JhsXdHKs", thumb: "/images/hero-behold-earth.jpg", title: "Behold the Earth — 1 Enoch 2–4", note: "Next in the series" } }]}
      shelves={[{ heading: "Films", cards: [{ videoId: "rXzcTiryNhk", title: "The Blessing of Enoch — 1 Enoch 1", note: "Widescreen", next: { videoId: "-Z8JhsXdHKs", title: "Behold the Earth — 1 Enoch 2–4", note: "Next" } }] }]}
    />
  );
  await act(async () =>
    (nearHub.host.querySelector('button[data-tv-hero-play="true"]') as HTMLButtonElement)?.click());
  // Player progress polls every 500ms; the cover rises on a poll.
  await act(async () => { await new Promise((r) => setTimeout(r, 650)); });
  const nearCard = nearHub.host.querySelector('[data-tv-end-card="next-in-series"]');
  check("in-app next card covers final stretch before ENDED",
    !!nearCard && !!nearCard.textContent?.includes("Behold the Earth"));
  check("countdown synced to film end (14s remaining)",
    !!nearCard?.querySelector('[data-tv-end-card-countdown="true"]')?.textContent?.includes("Playing next in 14"));
  check("shield stands over YouTube end screen",
    !!nearHub.host.querySelector('[data-tv-yt-endscreen-shield="true"]'));
  const keepBtn = nearCard?.querySelector('button[data-tv-end-card-keep-watching="true"]') as HTMLButtonElement | null;
  await act(async () => keepBtn?.click());
  check("Keep watching dismisses card, shield remains",
    !nearHub.host.querySelector('[data-tv-end-card="next-in-series"]') &&
    !!nearHub.host.querySelector('[data-tv-yt-endscreen-shield="true"]'));
  await fireEnded("rXzcTiryNhk");
  check("end card returns at ENDED after Keep watching, no countdown",
    !!nearHub.host.querySelector('[data-tv-end-card="next-in-series"]') &&
    !nearHub.host.querySelector('[data-tv-end-card-countdown="true"]'));
  const nearNext = nearHub.host.querySelector('button[data-tv-end-card-next="true"]') as HTMLButtonElement | null;
  await act(async () => nearNext?.click());
  check("Play next from covered stretch stays in app",
    !!nearHub.host.querySelector('[data-tv-hero-player="in-place"] a[href="https://www.youtube.com/watch?v=-Z8JhsXdHKs"]'));
  await act(async () => { window.dispatchEvent(new window.PopStateEvent("popstate")); });
  await act(async () => nearHub.root.unmount());
  nextPos = 0; nextDur = 0;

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
  // Jason, Dec 29, 2026: the widescreen/fullscreen button inside
  // the app/Jesus TV did nothing — our transport gradient covered
  // YouTube's fullscreen corner and swallowed the tap. The veil
  // must let taps fall through, and our own Fullscreen button
  // must answer. jsdom has no hit testing, so classes + the
  // click path are the regression guard.
  const transport = document.querySelector('[data-tv-seek-controls="true"]');
  check("transport veil lets taps fall through to player controls",
    !!transport?.classList.contains("pointer-events-none"));
  const fsBtn = document.querySelector(
    'button[data-tv-fullscreen="true"]'
  ) as HTMLButtonElement | null;
  check("player carries its own Fullscreen button", !!fsBtn);
  check("fullscreen button re-enables pointer events",
    !!fsBtn?.classList.contains("pointer-events-auto"));
  let fsCalls = 0;
  (window.HTMLElement.prototype as any).requestFullscreen = function () {
    fsCalls++; return Promise.resolve();
  };
  await act(async () => fsBtn?.click());
  check("Fullscreen button requests fullscreen on the player box",
    fsCalls === 1);
  await act(async () => {
    window.dispatchEvent(new window.PopStateEvent("popstate"));
  });
  await act(async () => wc.root.unmount());

  // Genesis overview (published Dec 29, 2026): the chapter card's
  // widescreen door opens the Genesis widescreen in the app.
  const genesis = await render(
    <WatchCard videos={[{
      id: "fVs3rWARbRU", title: "THE Beginning — Genesis Overview", verse: "Genesis 1:1",
      widescreen: { id: "TzSyPBMJzHw", title: "THE Beginning — Genesis Overview (Widescreen)" },
    }]} />
  );
  const genesisWide = genesis.host.querySelector(
    'button[data-watch-widescreen="true"]'
  ) as HTMLButtonElement | null;
  check("Genesis chapter offers Watch widescreen here", !!genesisWide);
  await act(async () => genesisWide?.click());
  check("Genesis widescreen opens in-app player with fullscreen door",
    !!document.querySelector('[role="dialog"] a[href="https://www.youtube.com/watch?v=TzSyPBMJzHw"]') &&
    !!document.querySelector('button[data-tv-fullscreen="true"]'));
  await act(async () => {
    window.dispatchEvent(new window.PopStateEvent("popstate"));
  });
  await act(async () => genesis.root.unmount());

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
