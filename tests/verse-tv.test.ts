/* Verse of the Day on Jesus TV (Jason, Dec 29, 2026).
 * Run: npx tsx tests/verse-tv.test.ts
 */
import { DAILY_VERSES } from "../lib/daily-verses";
import { verseTvFilms } from "../lib/verse-tv";

let passed = 0;
let failed = 0;
function check(name: string, ok: boolean) {
  if (ok) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}`);
  }
}

const byRef = (ref: string) => DAILY_VERSES.find((v) => v.ref === ref)!;

const matthew = verseTvFilms(byRef("Matthew 11:28"));
check("Matthew 11:28 attaches its two films", matthew.length === 2);
check(
  "Matthew films are the verse's own",
  matthew.every((f) => f.passage === "Matthew 11:28"),
);

const john = verseTvFilms(byRef("John 1:1"));
check("John 1:1 attaches one film", john.length === 1);
check(
  "John film prefers widescreen on TV",
  john[0]?.videoId === "7hubg_lmhHs" && john[0]?.vertical === undefined,
);

const luke = verseTvFilms(byRef("Luke 1:37"));
check("Luke 1:37 attaches Angel's News", luke[0]?.videoId === "utdU-RAgEik");
check("Luke Short keeps vertical shape", luke[0]?.vertical === true);

check(
  "Psalms 23:1 has no film shelf (verse stands alone)",
  verseTvFilms(byRef("Psalms 23:1")).length === 0,
);
check(
  "every attached film carries alt text",
  DAILY_VERSES.flatMap(verseTvFilms).every((f) => !!f.thumbAlt),
);

console.log(`verse-tv: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
