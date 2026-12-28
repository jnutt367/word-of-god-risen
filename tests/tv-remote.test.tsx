/* TV remote navigation (Dec 26, 2026): Fire Stick / Google TV
 * detection and spatial D-pad picking. Run:
 *   npx tsx --import ./tests/setup-dom.ts tests/tv-remote.test.tsx
 */
import { isTvUserAgent, landingFocusEl, pickNextIndex, selectableFrom, type RectLike } from "../components/TvRemoteNav";

let passed = 0;
let failed = 0;
function check(name: string, cond: boolean) {
  if (cond) { passed++; console.log(`  PASS ${name}`); }
  else { failed++; console.log(`  FAIL ${name}`); }
}

check("Fire Stick Silk UA is TV",
  isTvUserAgent("Mozilla/5.0 (Linux; Android 9; AFTMM Build/PS7233) AppleWebKit/537.36 Silk/112.0"));
check("Google TV UA is TV",
  isTvUserAgent("Mozilla/5.0 (Linux; Android 12; Chromecast) AppleWebKit/537.36 Chrome/120"));
check("Android TV UA is TV",
  isTvUserAgent("Mozilla/5.0 (Linux; Android TV 11; BRAVIA) AppleWebKit/537.36"));
check("phone UA is not TV",
  !isTvUserAgent("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120 Mobile"));
check("desktop UA is not TV",
  !isTvUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120"));

const r = (left: number, top: number, w = 100, h = 50): RectLike =>
  ({ left, top, right: left + w, bottom: top + h, width: w, height: h });
const cur = r(0, 0);
/* Grid: right neighbor, far-right, below, diagonal below-right. */
const grid = [r(120, 0), r(400, 0), r(0, 80), r(120, 80)];
check("right picks nearest in row", pickNextIndex(cur, grid, "right") === 0);
check("down picks below, not diagonal", pickNextIndex(cur, grid, "down") === 2);
check("left from leftmost finds nothing", pickNextIndex(cur, grid, "left") === -1);
check("up from topmost finds nothing", pickNextIndex(cur, grid, "up") === -1);
check("left picks nearest in row",
  pickNextIndex(r(400, 0), [r(0, 0), r(280, 0), r(400, 80)], "left") === 1);
check("up picks above in column",
  pickNextIndex(r(0, 300), [r(0, 0), r(0, 200), r(200, 200)], "up") === 1);

const btn=document.createElement("button");const inner=document.createElement("span");btn.appendChild(inner);document.body.appendChild(btn);
check("pointer over inner label selects the button", selectableFrom(inner)===btn);
check("pointer over plain text selects nothing", selectableFrom(document.body)===null);

/* Landing focus (Jason, Dec 28): opening TruVINE TV lands the
 * gold ring on the hero Play button the page names, even when
 * another control sits higher on the page. */
const main=document.createElement("main");document.body.appendChild(main);
const higher=document.createElement("button");main.appendChild(higher);
const heroPlay=document.createElement("button");
heroPlay.setAttribute("data-tv-landing-focus","true");main.appendChild(heroPlay);
check("landing focus is the named hero Play", landingFocusEl([higher,heroPlay])===heroPlay);
check("landing focus falls back to first control", landingFocusEl([higher])===higher);
console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
