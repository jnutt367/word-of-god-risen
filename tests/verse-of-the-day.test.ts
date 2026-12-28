/* Verse of the Day phase one (Jason, Dec 28, 2026).
 * Run: npx tsx tests/verse-of-the-day.test.ts
 */
import {
  DAILY_VERSES,
  dailyVerse,
  parseDateKey,
  plainDate,
  shiftDateKey,
  todayKeyEastern,
} from "../lib/daily-verses";

let passed = 0;
let failed = 0;
function check(name: string, ok: boolean) {
  if (ok) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}`);
  }
}

check("rotation holds 44 verses", DAILY_VERSES.length === 44);

const dec28 = parseDateKey("2026-12-28");
check("2026-12-28 parses", dec28 !== null);
check(
  "Dec 28 2026 verse is Psalms 19:14",
  dec28 !== null && dailyVerse(dec28).verse.ref === "Psalms 19:14",
);
check(
  "Psalms 19:14 exact WEB wording",
  dec28 !== null &&
    dailyVerse(dec28).verse.text ===
      "Let the words of my mouth and the meditation of my heart be acceptable in your sight, Yahweh, my rock, and my redeemer.",
);
check(
  "Psalms 19:14 chapter door",
  dec28 !== null && dailyVerse(dec28).verse.href === "/book/psalms/18",
);

check("invalid date rejected", parseDateKey("2026-02-30") === null);
check("garbage date rejected", parseDateKey("tomorrow") === null);
check("missing date rejected", parseDateKey(undefined) === null);
check("yesterday shifts", shiftDateKey("2026-12-28", -1) === "2026-12-27");
check("tomorrow shifts over year", shiftDateKey("2026-12-31", 1) === "2027-01-01");
check(
  "plain date words",
  plainDate("2026-12-28") === "Monday, December 28, 2026",
);
check(
  "eastern today key",
  todayKeyEastern(new Date("2026-12-28T15:11:00Z")) === "2026-12-28",
);
check(
  "eastern today before midnight ET",
  todayKeyEastern(new Date("2026-12-29T04:30:00Z")) === "2026-12-28",
);

// Every verse door is a real chapter route shape.
check(
  "all doors are chapter routes",
  DAILY_VERSES.every((v) => /^\/book\/[a-z0-9-]+\/\d+$/.test(v.href)),
);

console.log(`verse-of-the-day: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
