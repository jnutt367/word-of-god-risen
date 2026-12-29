/* DOM regression test: Jesus TV playback past 15s (Jason,
 * Dec 28, 2026, real device): every non-hero film stopped
 * around 15 seconds and Continue Watching never played past
 * its resume point. Root cause: progress reporting saved the
 * position, the shelf card fed that live position back in as
 * startSeconds, and WatchPlayer recreated the YouTube player
 * on every startSeconds change — a feedback loop pinning
 * playback at the resume threshold (15s fresh, the stored
 * point on resume). The hero froze its start point at click,
 * which is why only the hero played through.
 * Run: npx tsx --import ./tests/setup-dom.ts tests/tv-playback-past-15.test.tsx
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
    constructor(_el: HTMLElement, opts: any) {
      this.opts = opts; ytPlayers.push(this);
      this.time = opts.playerVars?.start ?? 0;
      opts.events?.onReady?.({ target: this });
      opts.events?.onStateChange?.({ data: 1 });
    }
    getIframe() { return this.iframe; }
    time = 0; state = 1; destroyed = false;
    playVideo() { this.state = 1; }
    pauseVideo() { this.state = 2; }
    seekTo(t: number) { this.time = t; }
    getPlayerState() { return this.state; }
    destroy() { this.destroyed = true; }
    getCurrentTime() { return this.time; }
    getDuration() { return 300; }
  },
};
let passed = 0, failed = 0;
function check(name: string, cond: boolean) {
  if (cond) { passed++; console.log(`  PASS ${name}`); }
  else { failed++; console.log(`  FAIL ${name}`); }
}
const sleep = async (ms: number) => {
  await act(async () => { await new Promise((r) => setTimeout(r, ms)); });
};
async function render(el: React.ReactElement) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => root.render(el));
  await sleep(0);
  return { host, root };
}
const JOHN = { videoId: "7hubg_lmhHs", title: "The Word Became Flesh — John 1", note: "Widescreen" };
const ENOCH = { videoId: "rXzcTiryNhk", thumb: "/x.jpg", title: "The Blessing of Enoch — 1 Enoch 1", note: "Widescreen" };
function seedProgress(videoId: string, title: string, position: number) {
  localStorage.setItem("wogr:tv-progress", JSON.stringify({
    [videoId]: { videoId, title, position, duration: 300, updatedAt: Date.now() },
  }));
}
function storedPosition(videoId: string): number {
  try {
    return JSON.parse(localStorage.getItem("wogr:tv-progress") ?? "{}")[videoId]?.position ?? -1;
  } catch { return -1; }
}

async function main() {
  const { default: TvHubShelves } = await import("../components/TvHubShelves");
  const hubEl = () => (
    <TvHubShelves hero={[ENOCH]} shelves={[{ heading: "Films", cards: [JOHN] }]} />
  );

  // A. Fresh shelf-card play sails past 15s: one player, never
  // recreated by its own progress reports.
  const duckEvents: boolean[] = [];
  window.addEventListener("wogr:tv-playing", (e) =>
    duckEvents.push(!!(e as CustomEvent).detail));
  localStorage.clear();
  let hub = await render(hubEl());
  let before = ytPlayers.length;
  const shelfBtn = hub.host.querySelector(
    'button[aria-label="Play here in the app — The Word Became Flesh — John 1"]'
  ) as HTMLButtonElement | null;
  check("shelf card stands", !!shelfBtn);
  await act(async () => shelfBtn?.click());
  await sleep(0);
  let player = ytPlayers[ytPlayers.length - 1];
  check("shelf play opens one player from the beginning",
    ytPlayers.length === before + 1 && !player?.opts.playerVars?.start);
  player.time = 16; await sleep(650); // progress report at 16s
  player.time = 40; await sleep(650); // progress report at 40s
  check("shelf film plays past 15s without player recreation",
    ytPlayers.length === before + 1 && !player.destroyed && storedPosition(JOHN.videoId) === 40);
  check("shelf film ducks House Sound while playing", duckEvents.includes(true));
  await act(async () => hub.root.unmount());

  // B. Continue Watching resume plays past the stored point.
  seedProgress(JOHN.videoId, JOHN.title, 95);
  hub = await render(hubEl());
  before = ytPlayers.length;
  const resumeBtn = hub.host.querySelector(
    'button[aria-label="Resume at 1:35 — The Word Became Flesh — John 1"]'
  ) as HTMLButtonElement | null;
  check("continue watching card stands", !!resumeBtn);
  await act(async () => resumeBtn?.click());
  await sleep(0);
  player = ytPlayers[ytPlayers.length - 1];
  check("resume starts at the stored point",
    ytPlayers.length === before + 1 && player?.opts.playerVars?.start === 95);
  player.time = 110; await sleep(650);
  player.time = 140; await sleep(650);
  check("resume plays past the stored point without recreation",
    ytPlayers.length === before + 1 && !player.destroyed && storedPosition(JOHN.videoId) === 140);
  await act(async () => hub.root.unmount());

  // C. Details-panel play (resume) plays past the stored point.
  seedProgress(JOHN.videoId, JOHN.title, 95);
  hub = await render(hubEl());
  before = ytPlayers.length;
  const detailsBtn = hub.host.querySelector(
    'button[aria-label="Details — The Word Became Flesh — John 1"]'
  ) as HTMLButtonElement | null;
  await act(async () => detailsBtn?.click());
  const detailsPlay = document.querySelector(
    'button[data-tv-details-play="true"]'
  ) as HTMLButtonElement | null;
  check("details play stands", !!detailsPlay);
  await act(async () => detailsPlay?.click());
  await sleep(0);
  player = ytPlayers[ytPlayers.length - 1];
  player.time = 125; await sleep(650);
  check("details resume plays past the stored point without recreation",
    ytPlayers.length === before + 1 && !player.destroyed && storedPosition(JOHN.videoId) === 125);
  await act(async () => hub.root.unmount());

  // D. Hero resume still plays through (the path that worked).
  seedProgress(ENOCH.videoId, ENOCH.title, 95);
  hub = await render(hubEl());
  before = ytPlayers.length;
  const heroPlay = hub.host.querySelector(
    'button[data-tv-hero-play="true"]'
  ) as HTMLButtonElement | null;
  await act(async () => heroPlay?.click());
  await sleep(0);
  player = ytPlayers[ytPlayers.length - 1];
  player.time = 130; await sleep(650);
  check("hero resume plays past the stored point without recreation",
    ytPlayers.length === before + 1 && !player.destroyed && storedPosition(ENOCH.videoId) === 130);
  await act(async () => hub.root.unmount());

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
}
void main();
