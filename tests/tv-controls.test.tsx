/* DOM test: Jesus TV YouTube-quality controls (Jason, Dec 31,
 * 2026) — player bar speed/volume/buffered/remaining, keyboard
 * shortcuts, hover preview, Up Next journey chaining.
 * Run: npx tsx --import ./tests/setup-dom.ts tests/tv-controls.test.tsx
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- mock player, same pattern as tv-library test */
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
    time = 60; state = 1; seekedTo: number | null = null;
    rate = 1; volume = 80; muted = false;
    playVideo() { this.state = 1; }
    pauseVideo() { this.state = 2; }
    seekTo(t: number) { this.seekedTo = t; this.time = t; }
    getPlayerState() { return this.state; }
    destroy() {}
    getCurrentTime() { return this.time; }
    getDuration() { return 300; }
    getVideoLoadedFraction() { return 0.5; }
    setPlaybackRate(r: number) { this.rate = r; }
    getPlaybackRate() { return this.rate; }
    setVolume(v: number) { this.volume = v; }
    getVolume() { return this.volume; }
    mute() { this.muted = true; }
    unMute() { this.muted = false; }
    isMuted() { return this.muted; }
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
const key = async (k: string) => {
  await act(async () => {
    document.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  });
};

async function main() {
  const { default: TvHubShelves } = await import("../components/TvHubShelves");
  const hub = await render(
    <TvHubShelves
      journeys={[["aaa111", "bbb222", "ccc333"]]}
      hero={[{ videoId: "aaa111", thumb: "/x.jpg", title: "Genesis — Overview", note: "Wide" }]}
      shelves={[{ heading: "Book Overviews", cards: [
        { videoId: "aaa111", title: "Genesis — Overview", note: "Wide" },
        { videoId: "bbb222", title: "Exodus — Overview", note: "Wide" },
        { videoId: "ccc333", title: "Leviticus — Overview", note: "Wide" },
      ] }]}
    />
  );
  check("shortcuts button stands", !!hub.host.querySelector('[data-tv-shortcuts-button="true"]'));
  await key("?");
  check("? opens shortcuts overlay", !!document.querySelector('[data-tv-shortcuts="true"]'));
  await key("Escape");
  check("Escape closes shortcuts overlay", !document.querySelector('[data-tv-shortcuts="true"]'));

  // Hover preview after calm delay, muted, stops on leave.
  const cardBtn = [...hub.host.querySelectorAll("button")].find((b) =>
    b.getAttribute("aria-label")?.includes("Exodus")) as HTMLButtonElement;
  await act(async () => { cardBtn.dispatchEvent(new window.MouseEvent("mouseover", { bubbles: true })); });
  check("no preview before the calm delay", !hub.host.querySelector('[data-tv-card-preview="muted"]'));
  await act(async () => { await new Promise((r) => setTimeout(r, 1000)); });
  const preview = hub.host.querySelector('[data-tv-card-preview="muted"] iframe') as HTMLIFrameElement | null;
  check("muted preview appears after delay", !!preview && preview.src.includes("mute=1") && preview.src.includes("bbb222"));
  await act(async () => { cardBtn.dispatchEvent(new window.MouseEvent("mouseout", { bubbles: true })); });
  check("preview stops when pointer leaves", !hub.host.querySelector('[data-tv-card-preview="muted"]'));

  // Play Genesis from hero: bar carries speed, volume, remaining.
  const heroPlay = hub.host.querySelector('button[data-tv-hero-play="true"]') as HTMLButtonElement;
  await act(async () => heroPlay.click());
  await act(async () => { await new Promise((r) => setTimeout(r, 600)); });
  const player = [...ytPlayers].reverse().find((p) => p.opts.videoId === "aaa111");
  check("speed controls stand", !!hub.host.querySelector('[data-tv-speed-controls="true"]'));
  check("volume controls stand", !!hub.host.querySelector('[data-tv-volume-controls="true"]'));
  check("time remaining shows", (hub.host.querySelector('[data-tv-seek-remaining="true"]')?.textContent ?? "").startsWith("-"));
  const bar = hub.host.querySelector('input[data-tv-seek-bar="true"]') as HTMLInputElement;
  check("buffered fraction reaches the bar", bar?.dataset.tvBufferedFraction === "0.50");
  const fast = hub.host.querySelector('button[data-tv-speed="1.5"]') as HTMLButtonElement;
  await act(async () => fast.click());
  check("speed button sets playback rate", player?.rate === 1.5);
  const muteBtn = hub.host.querySelector('button[data-tv-mute="true"]') as HTMLButtonElement;
  await act(async () => muteBtn.click());
  check("mute button mutes", player?.muted === true);
  await key("m");
  check("M key unmutes", player?.muted === false);
  await key("ArrowRight");
  check("Right arrow seeks +10s", player?.seekedTo === 70);
  await key("5");
  check("number key jumps by tenths", player?.seekedTo === 150);
  await key("k");
  check("K pauses", player?.state === 2);
  await key("k");
  check("K resumes", player?.state === 1);

  // Up Next from journey order even with no explicit next named.
  await act(async () => { player.opts.events.onStateChange({ data: 0 }); });
  const endCard = hub.host.querySelector('[data-tv-end-card="next-in-series"]');
  check("Up Next offers journey successor", !!endCard && !!endCard.textContent?.includes("Up Next") && !!endCard.textContent?.includes("Exodus"));
  check("Watch now and Not now stand",
    !!endCard?.querySelector('button[data-tv-end-card-next="true"]')?.textContent?.includes("Watch now") &&
    !!endCard?.querySelector('button[data-tv-end-card-keep-watching="true"]')?.textContent?.includes("Not now"));
  const watchNow = endCard?.querySelector('button[data-tv-end-card-next="true"]') as HTMLButtonElement;
  await act(async () => watchNow.click());
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  check("Watch now plays successor in place",
    [...ytPlayers].some((p) => p.opts.videoId === "bbb222"));

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}
main();
