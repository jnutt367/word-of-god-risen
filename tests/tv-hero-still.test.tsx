/* DOM test: Jesus TV still landing hero (Jason, Jan 2, 2027).
 * No autoplay film over the hero art and no Tap-for-sound
 * pill — visitors see the actual landing page hero with
 * Play, Details, and heart, and Play starts the film.
 * Run: npx tsx --import ./tests/setup-dom.ts tests/tv-hero-still.test.tsx
 */
import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";
(globalThis as Record<string, unknown>).self = globalThis;
(globalThis as Record<string, unknown>).IntersectionObserver = class {
  observe() {} unobserve() {} disconnect() {}
};
(globalThis as Record<string, unknown>).MutationObserver = class {
  observe() {} disconnect() {} takeRecords() { return []; }
};
const ytPlayers: any[] = [];
(globalThis as any).YT = (window as any).YT = {
  PlayerState: { PLAYING: 1, ENDED: 0 },
  Player: class {
    opts: any; iframe = document.createElement("iframe");
    constructor(_el: HTMLElement, opts: any) { this.opts = opts; ytPlayers.push(this); opts.events?.onReady?.({ target: this }); }
    getIframe() { return this.iframe; }
    playVideo() {}
    pauseVideo() {}
    destroy() {}
    getCurrentTime() { return 0; }
    getDuration() { return 52; }
  },
};
let passed = 0, failed = 0;
function check(name: string, cond: boolean) {
  if (cond) { passed++; console.log(`  PASS ${name}`); }
  else { failed++; console.log(`  FAIL ${name}`); }
}

async function main() {
  const { default: TvHubShelves } = await import("../components/TvHubShelves");
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => root.render(
    <TvHubShelves
      hero={[{ videoId: "r_OKisnT_Rg", thumb: "/x.jpg", heroThumb: "/x.jpg", title: "Welcome Home, Family — Jesus TV", note: "A home for the Word of God on your TV" }]}
      shelves={[{ heading: "Films", cards: [{ videoId: "TzSyPBMJzHw", title: "THE Beginning — Genesis Overview", note: "Widescreen" }] }]}
    />
  ));
  check("no autoplay frame over the hero",
    !host.querySelector('iframe[data-tv-hero-autoplay="muted"]') &&
    !host.querySelector('section[data-tv-hero="true"] iframe'));
  check("no Tap for sound pill",
    !host.querySelector('button[data-tv-hero-speaker="true"]') &&
    !host.textContent?.includes("Tap for sound"));
  check("still hero art and title stand",
    !!host.querySelector('img[data-hero-art="clean-no-lettering"]') &&
    !!host.textContent?.includes("Welcome Home, Family — Jesus TV"));
  const play = host.querySelector('button[data-tv-hero-play="true"]') as HTMLButtonElement | null;
  check("Play stands and is the remote landing focus",
    !!play && play.getAttribute("data-tv-landing-focus") === "true");
  check("Details stands", !!host.querySelector('button[data-tv-details="true"]'));
  check("heart stands", !!host.querySelector('button[data-tv-favorite]'));
  await act(async () => play?.click());
  check("Play starts the film in the hero",
    !!host.querySelector('[data-tv-hero-player="in-place"]'));
  const player = [...ytPlayers].reverse().find((p) => p.opts.videoId === "r_OKisnT_Rg");
  check("play start is from the beginning (no resume offset)",
    !!player && player.opts.playerVars?.start === undefined);
  await act(async () => root.unmount());
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
}
void main();
