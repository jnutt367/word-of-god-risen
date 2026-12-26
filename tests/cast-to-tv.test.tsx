/* DOM test for CastToTv (Dec 26, 2026): the chapter reader's
 * "Cast to TV" door renders, opens its panel, offers the YouTube
 * cast route when the chapter has a film, and says plainly when
 * it does not. Run:
 *   npx tsx --import ./tests/setup-dom.ts tests/cast-to-tv.test.tsx
 */
import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";
import CastToTv from "../components/CastToTv";

let passed = 0;
let failed = 0;
function check(name: string, cond: boolean) {
  if (cond) {
    passed++;
    console.log(`  PASS ${name}`);
  } else {
    failed++;
    console.log(`  FAIL ${name}`);
  }
}

async function render(el: React.ReactElement) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => root.render(el));
  return { host, root };
}

async function main() {
  // Chapter with a film: Mark 1.
  const a = await render(
    <CastToTv
      slug="mark"
      bookTitle="Mark"
      chapterIdx={0}
      chapterNum={1}
      film={{
        id: "z9pwCVw7Rf0",
        title: "The Gospel of Mark — Chapter 1",
        note: "film",
      }}
      videos={[]}
    />
  );
  const btn = a.host.querySelector(
    'button[aria-label="Cast Mark 1 to your TV"]'
  ) as HTMLButtonElement | null;
  check("cast button renders with chapter name", !!btn);
  check("panel closed before tap", !a.host.textContent?.includes("Fire Stick"));
  await act(async () => btn?.click());
  check(
    "panel opens with Fire Stick steps",
    !!a.host.textContent?.includes("open YouTube there")
  );
  const link = a.host.querySelector(
    'a[href="https://www.youtube.com/watch?v=z9pwCVw7Rf0"]'
  );
  check("YouTube cast link points at the film", !!link);
  check(
    "phone-as-remote explained",
    !!a.host.textContent?.includes("phone becomes the remote")
  );
  // Dec 26 phone screenshot: panel anchored right-0 to a left-side
  // button at 92vw clipped off the left edge. On phones it must be
  // fixed inside both screen edges instead.
  const panel = a.host.querySelector(
    '[role="region"][aria-label="Cast this chapter to your TV"]'
  );
  check(
    "phone panel fixed inside screen edges, not button-anchored",
    !!panel &&
      panel.className.includes("fixed") &&
      panel.className.includes("inset-x-4") &&
      !panel.className.includes("w-[min(92vw")
  );
  const closeBtn = a.host.querySelector(
    'button[aria-label="Close cast panel"]'
  ) as HTMLButtonElement | null;
  check("close button renders", !!closeBtn);
  await act(async () => closeBtn?.click());
  check(
    "close button closes the panel",
    !a.host.querySelector('[role="region"][aria-label="Cast this chapter to your TV"]')
  );
  await act(async () => a.root.unmount());

  // Chapter without a film: honest reading route, no fake cast.
  const b = await render(
    <CastToTv
      slug="genesis"
      bookTitle="Genesis"
      chapterIdx={0}
      chapterNum={1}
      film={null}
      videos={[]}
    />
  );
  const btn2 = b.host.querySelector(
    'button[aria-label="Cast Genesis 1 to your TV"]'
  ) as HTMLButtonElement | null;
  await act(async () => btn2?.click());
  check(
    "no-film chapter says so plainly",
    !!b.host.textContent?.includes("hasn’t been made yet")
  );
  check(
    "no YouTube cast link invented",
    !b.host.querySelector('a[href*="youtube.com/watch"]')
  );
  check(
    "copy-link route offered",
    !!b.host.textContent?.includes("Copy this chapter's link")
  );
  await act(async () => b.root.unmount());

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main();
