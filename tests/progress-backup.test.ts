/* Lifetime-store backup tests — run with tsx in a jsdom window.
 * Covers the Dec 20, 2026 safeguard: every save of the read set
 * (wogr_progress_v2) and the listened set (wogr_listened_v1) also
 * writes a timestamped, never-shrinking backup under a sibling
 * key, and load restores the primary from the backup when the
 * primary reads empty or corrupt. Scenarios: (a) full sets
 * round-trip unchanged; (b) wiped or corrupt primary restores
 * from backup; (c) both empty stays the zero state; (d) the
 * backup never shrinks under a smaller or empty save. The
 * watched store keeps its plain save/load — no backup.
 */
import { JSDOM } from "jsdom";
import {
  loadProgress,
  saveProgress,
  readOnPage,
  chapterKey,
  type ProgressMap,
} from "../lib/progress";
import {
  loadListened,
  saveListened,
  loadWatched,
  saveWatched,
  listenedOnPage,
  listenedKey,
  type MediaMap,
} from "../lib/media-progress";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/",
});
(globalThis as unknown as { window: unknown }).window = dom.window;
const ls = dom.window.localStorage;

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

const READ_KEY = "wogr_progress_v2";
const READ_BACKUP_KEY = "wogr_progress_v2__backup";
const LISTENED_KEY = "wogr_listened_v1";
const LISTENED_BACKUP_KEY = "wogr_listened_v1__backup";
const WATCHED_KEY = "wogr_watched_v1";

const fullRead: ProgressMap = {
  [chapterKey("genesis", 0)]: { title: "Genesis 1", at: 100 },
  [chapterKey("genesis", 1)]: { title: "Genesis 2", at: 101 },
  [chapterKey("matthew", 0)]: { title: "Matthew 1", at: 102 },
  [chapterKey("matthew", 1)]: { title: "Matthew 2", at: 103 },
  [chapterKey("matthew", 2)]: { title: "Matthew 3", at: 104 },
};
const fullListened: MediaMap = {
  [listenedKey("ezekiel", 0)]: { title: "Ezekiel 1", at: 200 },
  [listenedKey("ezekiel", 1)]: { title: "Ezekiel 2", at: 201 },
  [listenedKey("ezekiel", 2)]: { title: "Ezekiel 3", at: 202 },
  [listenedKey("ezekiel", 3)]: { title: "Ezekiel 4", at: 203 },
};
const sameMap = (a: Record<string, unknown>, b: Record<string, unknown>) =>
  JSON.stringify(a) === JSON.stringify(b);

// (c) Both empty — the zero state, exactly as before the safeguard.
ls.clear();
check("(c) fresh read store loads empty", Object.keys(loadProgress()).length === 0);
check("(c) fresh listened store loads empty", Object.keys(loadListened()).length === 0);

// (a) Full sets round-trip unchanged, counts intact.
saveProgress(fullRead);
saveListened(fullListened);
check("(a) read set round-trips", sameMap(loadProgress(), fullRead));
check("(a) listened set round-trips", sameMap(loadListened(), fullListened));
check(
  "(a) read counts unchanged",
  readOnPage(loadProgress(), "matthew").length === 3 &&
    readOnPage(loadProgress(), "genesis").length === 2
);
check(
  "(a) listened counts unchanged",
  listenedOnPage(loadListened(), "ezekiel").length === 4
);
// The backups exist, timestamped, holding the same maps.
const readBackup = JSON.parse(ls.getItem(READ_BACKUP_KEY) || "null");
check(
  "(a) read backup is timestamped and whole",
  typeof readBackup?.savedAt === "number" && sameMap(readBackup.map, fullRead)
);
const listenedBackup = JSON.parse(ls.getItem(LISTENED_BACKUP_KEY) || "null");
check(
  "(a) listened backup is timestamped and whole",
  typeof listenedBackup?.savedAt === "number" &&
    sameMap(listenedBackup.map, fullListened)
);

// (b) Primary wiped — load restores the full set and rewrites the primary.
ls.removeItem(READ_KEY);
ls.removeItem(LISTENED_KEY);
check("(b) wiped read primary restores", sameMap(loadProgress(), fullRead));
check("(b) wiped listened primary restores", sameMap(loadListened(), fullListened));
check(
  "(b) restore rewrites the primary key",
  sameMap(JSON.parse(ls.getItem(READ_KEY) || "{}"), fullRead)
);

// (b) Primary corrupt — same healing.
ls.setItem(READ_KEY, "{not json");
ls.setItem(LISTENED_KEY, "][");
check("(b) corrupt read primary restores", sameMap(loadProgress(), fullRead));
check("(b) corrupt listened primary restores", sameMap(loadListened(), fullListened));

// A non-empty primary always wins, even over a larger backup.
const smallerPrimary: ProgressMap = {
  [chapterKey("psalms", 0)]: { title: "Psalm 1", at: 300 },
};
ls.setItem(READ_KEY, JSON.stringify(smallerPrimary));
check("(2) non-empty primary wins", sameMap(loadProgress(), smallerPrimary));

// (d) The backup never shrinks: an empty save, then a smaller
// save, leave the full backup in place — and a later wipe still
// heals to the FULL set, not to the smaller save.
saveProgress({});
saveProgress({ [chapterKey("genesis", 0)]: { title: "Genesis 1", at: 100 } });
const readBackupAfter = JSON.parse(ls.getItem(READ_BACKUP_KEY) || "null");
check("(d) empty/smaller saves never shrink the read backup", sameMap(readBackupAfter.map, fullRead));
ls.removeItem(READ_KEY);
check("(d) wipe after small saves restores the full read set", sameMap(loadProgress(), fullRead));

saveListened({});
const listenedBackupAfter = JSON.parse(ls.getItem(LISTENED_BACKUP_KEY) || "null");
check("(d) empty save never shrinks the listened backup", sameMap(listenedBackupAfter.map, fullListened));
ls.removeItem(LISTENED_KEY);
check("(d) wipe restores the full listened set", sameMap(loadListened(), fullListened));

// A save that grows the set does move the backup forward.
const grownRead: ProgressMap = {
  ...fullRead,
  [chapterKey("john", 0)]: { title: "John 1", at: 400 },
};
saveProgress(grownRead);
const readBackupGrown = JSON.parse(ls.getItem(READ_BACKUP_KEY) || "null");
check("(d) a growing save advances the backup", sameMap(readBackupGrown.map, grownRead));

// The watched store is untouched by the safeguard: plain
// round-trip, and no backup key is ever written for it.
ls.clear();
saveWatched({ abc123: { title: "Overview", at: 1 } });
check("watched round-trips plainly", sameMap(loadWatched(), { abc123: { title: "Overview", at: 1 } }));
check("watched writes no backup", ls.getItem(`${WATCHED_KEY}__backup`) === null);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
