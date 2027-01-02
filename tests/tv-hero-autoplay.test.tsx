/* DOM test: Jesus TV welcome hero muted autoplay + speaker
 * prompt (Jason, Jan 1, 2027). Browsers block autoplay with
 * sound, so the welcome plays muted with captions and the
 * speaker door starts Teddy's voice from the beginning.
 * Run: npx tsx --import ./tests/setup-dom.ts tests/tv-hero-autoplay.test.tsx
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
      hero={[{ videoId: "r_OKisnT_Rg", heroAutoplayMuted: true, thumb: "/x.jpg", title: "Welcome Home, Family — Jesus TV", note: "A home for the Word of God on your TV" }]}
      shelves={[{ heading: "Films", cards: [{ videoId: "TzSyPBMJzHw", title: "THE Beginning — Genesis Overview", note: "Widescreen" }] }]}
    />
  ));
  const frame = host.querySelector('iframe[data-tv-hero-autoplay="muted"]') as HTMLIFrameElement | null;
  check("muted autoplay frame stands", !!frame);
  check("autoplay is muted with captions, looped, no controls",
    !!frame && frame.src.includes("autoplay=1") && frame.src.includes("mute=1") &&
    frame.src.includes("cc_load_policy=1") && frame.src.includes("loop=1") &&
    frame.src.includes("controls=0"));
  check("muted frame is out of the tab order", frame?.tabIndex === -1);
  const speaker = host.querySelector('button[data-tv-hero-speaker="true"]') as HTMLButtonElement | null;
  check("speaker prompt stands", !!speaker && !!speaker.textContent?.includes("Tap for sound"));
  check("speaker is the remote landing focus",
    speaker?.getAttribute("data-tv-landing-focus") === "true" &&
    !host.querySelector('button[data-tv-hero-play="true"]')?.hasAttribute("data-tv-landing-focus"));
  await act(async () => speaker?.click());
  check("speaker starts the film in the hero with sound",
    !!host.querySelector('[data-tv-hero-player="in-place"]') &&
    !host.querySelector('iframe[data-tv-hero-autoplay="muted"]'));
  const player = [...ytPlayers].reverse().find((p) => p.opts.videoId === "r_OKisnT_Rg");
  check("sound start is from the beginning (no resume offset)",
    !!player && player.opts.playerVars?.start === undefined);
  await act(async () => root.unmount());
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
}
void main();
