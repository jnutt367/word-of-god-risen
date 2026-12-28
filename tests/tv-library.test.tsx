/* DOM test: TruVINE TV library (Jason, Dec 28, 2026) —
 * continue watching, countdown end card, search, details,
 * favorites. Run:
 * npx tsx --import ./tests/setup-dom.ts tests/tv-library.test.tsx
 */
import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";
(globalThis as Record<string, unknown>).self = globalThis;
(globalThis as Record<string, unknown>).IntersectionObserver = class {
  observe() {} unobserve() {} disconnect() {}
};
const ytPlayers: any[] = [];
(globalThis as any).YT = (window as any).YT = {
  PlayerState: { PLAYING: 1, ENDED: 0 },
  Player: class {
    opts: any; iframe = document.createElement("iframe");
    constructor(_el: HTMLElement, opts: any) { this.opts = opts; ytPlayers.push(this); opts.events?.onReady?.({ target: this }); }
    getIframe() { return this.iframe; }
    time = 95; state = 1; seekedTo: number | null = null;
    playVideo() { this.state = 1; }
    pauseVideo() { this.state = 2; }
    seekTo(t: number) { this.seekedTo = t; this.time = t; }
    getPlayerState() { return this.state; }
    destroy() {}
    getCurrentTime() { return this.time; }
    getDuration() { return 300; }
  },
};
let passed = 0, failed = 0;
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
const setInput = async (input: HTMLInputElement, value: string) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
  await act(async () => {
    setter?.call(input, value);
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
};

async function main() {
  // Seed continue-watching + favorites before mount.
  localStorage.setItem("wogr:tv-progress", JSON.stringify({
    rXzcTiryNhk: { videoId: "rXzcTiryNhk", title: "The Blessing of Enoch — 1 Enoch 1", position: 95, duration: 300, updatedAt: Date.now() },
  }));
  localStorage.setItem("wogr:tv-favorites", JSON.stringify([
    { key: "7hubg_lmhHs", videoId: "7hubg_lmhHs", title: "The Word Became Flesh — John 1", savedAt: Date.now() },
  ]));
  const { default: TvHubShelves } = await import("../components/TvHubShelves");
  const hub = await render(
    <TvHubShelves
      hero={[{ videoId: "rXzcTiryNhk", thumb: "/x.jpg", title: "The Blessing of Enoch — 1 Enoch 1", note: "Widescreen", next: { videoId: "-Z8JhsXdHKs", title: "Behold the Earth — 1 Enoch 2–4", note: "Next" } }]}
      shelves={[{ heading: "Films", cards: [
        { videoId: "rXzcTiryNhk", title: "The Blessing of Enoch — 1 Enoch 1", note: "Widescreen", next: { videoId: "-Z8JhsXdHKs", title: "Behold the Earth — 1 Enoch 2–4", note: "Next" } },
        { videoId: "7hubg_lmhHs", title: "The Word Became Flesh — John 1", note: "Widescreen" },
        { href: "/book/luke/1", title: "Luke 2", note: "The birth of Jesus" },
      ] }]}
    />
  );
  check("continue watching row stands with resume point",
    !!hub.host.textContent?.includes("Continue Watching") &&
    !!hub.host.textContent?.includes("Resume at 1:35"));
  check("progress bar stands", !!hub.host.querySelector('[data-tv-progress-bar="true"]'));
  check("favorites row stands", !!hub.host.textContent?.includes("Your Favorites"));
  check("hero offers Resume + Play from beginning",
    !!hub.host.querySelector('button[data-tv-hero-play="true"]')?.textContent?.includes("Resume 1:35") &&
    !!hub.host.querySelector('button[data-tv-hero-restart="true"]'));
  check("search box stands", !!hub.host.querySelector('input#tv-search'));

  // Search filters to John only.
  const input = hub.host.querySelector('input#tv-search') as HTMLInputElement;
  await setInput(input, "John");
  check("search finds John, hides shelves",
    !!hub.host.textContent?.includes("Search results") &&
    !!hub.host.textContent?.includes("1 title found") &&
    !hub.host.textContent?.includes("Continue Watching"));
  await setInput(input, "zzzz");
  check("search no-results message is honest",
    !!hub.host.textContent?.includes("Nothing found"));
  await setInput(input, "");

  // Favorite toggle on Luke 2 adds it to favorites storage.
  const favBtn = hub.host.querySelector('button[aria-label="Save to favorites — Luke 2"]') as HTMLButtonElement | null;
  check("card favorite button stands", !!favBtn);
  await act(async () => favBtn?.click());
  check("favorite saved to device storage",
    (localStorage.getItem("wogr:tv-favorites") ?? "").includes("Luke 2"));

  // Details panel: passage, resume, favorite, back.
  const detailsBtn = hub.host.querySelector('button[aria-label="Details — The Blessing of Enoch — 1 Enoch 1"]') as HTMLButtonElement | null;
  await act(async () => detailsBtn?.click());
  const panel = document.querySelector('[data-tv-details-panel="true"]');
  check("details panel opens with passage + watched time",
    !!panel && !!panel.textContent?.includes("1 Enoch 1") &&
    !!panel.textContent?.includes("1:35 of 5:00 watched") &&
    !!panel.querySelector('button[data-tv-details-play="true"]'));
  await act(async () => { window.dispatchEvent(new window.PopStateEvent("popstate")); });
  check("Back closes details panel", !document.querySelector('[data-tv-details-panel="true"]'));

  // Hero resume plays in hero; ending shows countdown; Cancel stops it.
  const heroPlay = hub.host.querySelector('button[data-tv-hero-play="true"]') as HTMLButtonElement;
  await act(async () => heroPlay.click());
  check("hero resume plays in place", !!hub.host.querySelector('[data-tv-hero-player="in-place"]'));
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  const player = [...ytPlayers].reverse().find((p) => p.opts.videoId === "rXzcTiryNhk");
  check("resume start second passed to player", player?.opts.playerVars?.start === 95);
  // Remote transport (Jason, Dec 28, 2026): fast forward /
  // rewind buttons, seek bar, and the remote's media keys.
  check("seek controls stand in the hero player",
    !!hub.host.querySelector('[data-tv-seek-controls="true"]') &&
    !!hub.host.querySelector('button[data-tv-seek-forward="true"]') &&
    !!hub.host.querySelector('button[data-tv-seek-back="true"]') &&
    !!hub.host.querySelector('input[data-tv-seek-bar="true"]'));
  const ff = hub.host.querySelector('button[data-tv-seek-forward="true"]') as HTMLButtonElement;
  const rw = hub.host.querySelector('button[data-tv-seek-back="true"]') as HTMLButtonElement;
  await act(async () => ff.click());
  check("fast forward seeks +15s", player?.seekedTo === 110);
  await act(async () => ff.click());
  check("repeated fast forward accumulates", player?.seekedTo === 125);
  await act(async () => rw.click());
  check("rewind seeks -15s", player?.seekedTo === 110);
  await act(async () => {
    document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "MediaFastForward", bubbles: true }));
  });
  check("remote MediaFastForward key seeks", player?.seekedTo === 125);
  await act(async () => {
    document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "MediaRewind", bubbles: true }));
  });
  check("remote MediaRewind key seeks back", player?.seekedTo === 110);
  const bar = hub.host.querySelector('input[data-tv-seek-bar="true"]') as HTMLInputElement;
  await setInput(bar, "200");
  check("seek bar scrubs to the chosen second", player?.seekedTo === 200);
  const playBtn = hub.host.querySelector('button[data-tv-seek-play="true"]') as HTMLButtonElement;
  await act(async () => playBtn.click());
  check("pause button pauses the film", player?.state === 2);
  await act(async () => {
    document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "MediaPlayPause", bubbles: true }));
  });
  check("remote MediaPlayPause resumes", player?.state === 1);
  const { seekTarget, SEEK_STEP_SECONDS } = await import("../components/WatchPlayer");
  check("seek clamps at start and near end",
    SEEK_STEP_SECONDS === 15 && seekTarget(5, -15, 300) === 0 && seekTarget(295, 15, 300) === 299);
  await act(async () => player?.opts.events?.onStateChange?.({ data: 0 }));
  const countdown = hub.host.querySelector('[data-tv-end-card-countdown="true"]');
  check("end card countdown stands", !!countdown && !!countdown.textContent?.includes("Playing next in 10"));
  check("finished film leaves continue watching storage",
    !(localStorage.getItem("wogr:tv-progress") ?? "").includes("rXzcTiryNhk"));
  const cancel = hub.host.querySelector('button[data-tv-end-card-cancel="true"]') as HTMLButtonElement | null;
  await act(async () => cancel?.click());
  check("Cancel stops countdown, end card stays",
    !hub.host.querySelector('[data-tv-end-card-countdown="true"]') &&
    !!hub.host.querySelector('[data-tv-end-card="next-in-series"]'));
  await act(async () => { window.dispatchEvent(new window.PopStateEvent("popstate")); });
  await act(async () => hub.root.unmount());

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
}
void main();
