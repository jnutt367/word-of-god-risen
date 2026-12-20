/**
 * The whole Bible, finished — on-device detection (Dec 20, 2026).
 *
 * Jason's request: when a reader has read or heard the WHOLE
 * Bible, let the map say so — by place only, never by person.
 * The server holds no device identity and no per-device chapter
 * set, on purpose; the one place a reader's chapter set exists
 * is the reader's own device, in the two lifetime stores:
 *   - the read set     (wogr_progress_v2, lib/progress.ts)
 *   - the listened set (wogr_listened_v1, lib/media-progress.ts)
 * So the check lives here, on the device, exactly as book
 * completion already does (lib/book-credit.ts + ReaderView):
 * when the union of the two sets covers every canon chapter,
 * ONE anonymous "bible" beat fires through the existing doors
 * (lib/heartbeat.ts beatBibleComplete), once ever per device.
 * No chapter list, no book list, no identity ever leaves the
 * device — the beat is the kind and nothing else.
 *
 * THE INVENTORY: the canon is the 66 books of data/books.ts
 * whose testament is "old" or "new" — 1,189 chapters (929 OT +
 * 260 NT). NOT the app's wider library (the 12 "extra" books —
 * Enoch, Jasher, Sirach, the Parables, Jason's testimony — are
 * a further honor, not part of "the whole Bible"), and NOT the
 * Teddy audio manifest, which is an availability index that
 * grows and shrinks with the repair program. A chapter counts
 * when it stands in the read set OR the listened set; reading
 * some and hearing others mixes freely, the way people actually
 * finish. The "I listened" tap does not count: it leaves no
 * per-chapter record on the device, so there is nothing exact
 * to count (see HEARTBEAT.md, "The whole Bible").
 *
 * The counting itself is pure — kept apart from the firing so
 * it can be checked on its own, like lib/book-credit.ts.
 */
import { BOOKS } from "@/data/books";
import { beatBibleComplete } from "@/lib/heartbeat";

/** The canon books: the 66 of the old and new testaments. */
export const CANON_BOOKS = BOOKS.filter(
  (b) => b.testament === "old" || b.testament === "new"
);

/** The whole Bible: 1,189 chapters. Derived from the inventory
 *  itself, never hand-typed, so a corrected chapter count in
 *  data/books.ts moves the bar with it. */
export const CANON_CHAPTER_COUNT = CANON_BOOKS.reduce(
  (sum, b) => sum + b.chapters,
  0
);

/** Every canon chapter key, in the stores' own "slug::index"
 *  form (0-based index, as lib/progress.ts keys them). Built
 *  once, lazily — 1,189 entries. */
let canonKeysCache: Set<string> | null = null;
export function canonChapterKeys(): Set<string> {
  if (canonKeysCache) return canonKeysCache;
  const keys = new Set<string>();
  for (const b of CANON_BOOKS) {
    for (let i = 0; i < b.chapters; i++) keys.add(`${b.slug}::${i}`);
  }
  canonKeysCache = keys;
  return keys;
}

/** How many DISTINCT canon chapters stand in the union of the
 *  two key sets. Pure: pass the stores' key lists (or any
 *  iterables of "slug::index" keys). Keys outside the canon —
 *  extra books, stale slugs — simply do not count. */
export function bibleUnionCount(
  readKeys: Iterable<string>,
  listenedKeys: Iterable<string>
): number {
  const canon = canonChapterKeys();
  const seen = new Set<string>();
  for (const k of readKeys) if (canon.has(k)) seen.add(k);
  for (const k of listenedKeys) if (canon.has(k)) seen.add(k);
  return seen.size;
}

/** Has this device finished the whole Bible? Pure. */
export function bibleComplete(
  readKeys: Iterable<string>,
  listenedKeys: Iterable<string>
): boolean {
  return bibleUnionCount(readKeys, listenedKeys) >= CANON_CHAPTER_COUNT;
}

/**
 * The live check: compute the union from the two stores' maps
 * and, when it first covers the canon, fire the once-ever bible
 * beat (the guard lives in beatBibleComplete). Called by
 * ProgressProvider once on load — which is what recovers a
 * completion that already happened before this shipped, the
 * next time the device opens the app — and again after every
 * write to either store. Returns whether the device stands
 * complete, fired or not.
 */
export function checkBibleComplete(
  read: Record<string, unknown>,
  listened: Record<string, unknown>
): boolean {
  const complete = bibleComplete(Object.keys(read), Object.keys(listened));
  if (complete) beatBibleComplete();
  return complete;
}
