/* DOM test: welcome hero end card -> Genesis Up Next
 * (Jason, Jan 1, 2027). The 51.7s welcome must NOT raise the
 * end card 20s early over Teddy's closing words; at ENDED the
 * Genesis card rises, focused, and Watch now starts Genesis
 * right in the hero.
 * Run: npx tsx --import ./tests/setup-dom.ts tests/tv-welcome-end-card.test.tsx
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
let pos = 0; let dur = 0;
(globalThis as any).YT = (window as any).YT = {
  PlayerState: { PLAYING: 1, ENDED: 0 },
  Player: class {
    opts: any; iframe = document.createElement("iframe");
    constructor(_el: HTMLElement, opts: any) { this.opts = opts; ytPlayers.push(this); opts.events?.onReady?.({ target: this }); }
    getIframe() { return this.iframe; }
    playVideo() {}
    pauseVideo() {}
    destroy() {}
    seekTo() {}
    getCurrentTime() { return pos; }
    getDuration() { return dur; }
    getPlayerState() { return 1; }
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
      journeys={[["r_OKisnT_Rg", "TzSyPBMJzHw"]]}
      hero={[
        { videoId: "r_OKisnT_Rg", endCardOnEndedOnly: true, thumb: "/x.jpg", title: "Welcome Home, Family — Jesus TV", note: "A home for the Word of God on your TV" },
        { videoId: "TzSyPBMJzHw", thumb: "/g.jpg", heroThumb: "/g.jpg", title: "THE Beginning — Genesis Overview", note: "Widescreen film · Adam, Noah, Abraham, Joseph" },
      ]}
      shelves={[{ heading: "Films", cards: [{ videoId: "TzSyPBMJzHw", title: "THE Beginning — Genesis Overview", note: "Widescreen" }] }]}
    />
  ));
  const play = host.querySelector('button[data-tv-hero-play="true"]') as HTMLButtonElement | null;
  check("still hero Play stands, no autoplay speaker pill",
    !!play && !host.querySelector('button[data-tv-hero-speaker="true"]'));
  // Final stretch: 14s remaining of the 51.7s welcome — the
  // end card must stay down while Teddy finishes.
  pos = 38; dur = 52;
  await act(async () => play?.click());
  await act(async () => { await new Promise((r) => setTimeout(r, 650)); });
  check("no end card over Teddy's closing words (14s left)",
    !host.querySelector('[data-tv-end-card="next-in-series"]'));
  // Film ends: Genesis Up Next card rises.
  const player = [...ytPlayers].reverse().find((p) => p.opts.videoId === "r_OKisnT_Rg");
  await act(async () => player?.opts.events?.onStateChange?.({ data: 0 }));
  const endCard = host.querySelector('[data-tv-end-card="next-in-series"]');
  check("Genesis Up Next end card rises at ENDED",
    !!endCard && !!endCard.textContent?.includes("Up Next") &&
    !!endCard.textContent?.includes("THE Beginning — Genesis Overview"));
  check("countdown will start Genesis by itself",
    !!endCard?.querySelector('[data-tv-end-card-countdown="true"]')?.textContent?.includes("Playing next in 10"));
  const nextBtn = endCard?.querySelector('button[data-tv-end-card-next="true"]') as HTMLButtonElement | null;
  check("Watch now focused for remote OK", document.activeElement === nextBtn);
  await act(async () => nextBtn?.click());
  check("Watch now starts Genesis in the hero",
    !!host.querySelector('[data-tv-hero-player="in-place"] a[href="https://www.youtube.com/watch?v=TzSyPBMJzHw"]') &&
    !host.querySelector('[data-tv-end-card="next-in-series"]'));
  await act(async () => root.unmount());
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
}
void main();
