/* Listened + watched progress: persisted in localStorage.
 *
 * Two stores, kept separate from the chapter "read" store
 * (wogr_progress_v2 in lib/progress.ts) so read-state — which the
 * reading plans depend on — stays untouched:
 *  - wogr_listened_v1: chapters the user listened to (Teddy narration),
 *    keyed "slug::chapterIndex" like the read store.
 *  - wogr_watched_v1: overview videos the user watched, keyed by
 *    YouTube video id.
 *
 * THE BACKUP (Dec 20, 2026): the listened store is, with the read
 * store, one of the two lifetime records a reader's whole-Bible
 * completion is counted from — and both live only on the reader's
 * own device (chapter sets never leave the device; see
 * HEARTBEAT.md). When Jason's phone lost both stores device-side
 * on Dec 20, the read store gained a self-healing backup (see
 * lib/progress.ts); the listened store keeps the same spare here:
 * a timestamped copy under a sibling key, written on every save
 * under never-shrink, restored on load whenever the primary
 * reads empty or corrupt. The watched store is a convenience
 * record, not a lifetime one, and keeps its plain save/load.
 */
export interface MediaEntry {
  title: string;
  at: number;
}

export type MediaMap = Record<string, MediaEntry>;

const LISTENED_KEY = "wogr_listened_v1";
const LISTENED_BACKUP_KEY = "wogr_listened_v1__backup";
const WATCHED_KEY = "wogr_watched_v1";

interface StoreBackup {
  savedAt: number;
  map: MediaMap;
}

export const listenedKey = (slug: string, idx: number) => `${slug}::${idx}`;

/** Parse a stored map; null when absent, corrupt, or not a map. */
function parseMap(raw: string | null): MediaMap | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as MediaMap;
  } catch {
    return null;
  }
}

function safeGet(storeKey: string): string | null {
  try {
    return window.localStorage.getItem(storeKey);
  } catch {
    return null;
  }
}

/** A backup key's map, or null when there is no usable backup. */
function loadBackupMap(backupKey: string): MediaMap | null {
  try {
    const parsed: unknown = JSON.parse(safeGet(backupKey) || "null");
    const map = (parsed as StoreBackup | null)?.map;
    if (!map || typeof map !== "object" || Array.isArray(map)) return null;
    return Object.keys(map).length > 0 ? map : null;
  } catch {
    return null;
  }
}

function loadMap(storeKey: string, backupKey?: string): MediaMap {
  if (typeof window === "undefined") return {};
  const primary = parseMap(safeGet(storeKey));
  if (primary && Object.keys(primary).length > 0) return primary;
  // Primary empty or unreadable — heal from the backup if this
  // store keeps one and it holds the reader's history.
  if (backupKey) {
    const backup = loadBackupMap(backupKey);
    if (backup) {
      try {
        window.localStorage.setItem(storeKey, JSON.stringify(backup));
      } catch {
        /* the restored map is returned either way */
      }
      return backup;
    }
  }
  return primary ?? {};
}

function saveMap(storeKey: string, map: MediaMap, backupKey?: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storeKey, JSON.stringify(map));
  } catch {
    /* storage unavailable — progress just won't persist */
  }
  if (!backupKey) return;
  // The backup, under never-shrink: only a save at least as large
  // as the backup's map may replace it.
  try {
    const current = loadBackupMap(backupKey);
    const currentSize = current ? Object.keys(current).length : 0;
    if (Object.keys(map).length >= currentSize) {
      const backup: StoreBackup = { savedAt: Date.now(), map };
      window.localStorage.setItem(backupKey, JSON.stringify(backup));
    }
  } catch {
    /* the backup is best-effort — the primary already saved */
  }
}

export function loadListened(): MediaMap {
  return loadMap(LISTENED_KEY, LISTENED_BACKUP_KEY);
}

export function saveListened(map: MediaMap): void {
  saveMap(LISTENED_KEY, map, LISTENED_BACKUP_KEY);
}

export function loadWatched(): MediaMap {
  return loadMap(WATCHED_KEY);
}

export function saveWatched(map: MediaMap): void {
  saveMap(WATCHED_KEY, map);
}

export function listenedOnPage(map: MediaMap, slug: string): number[] {
  const prefix = `${slug}::`;
  return Object.keys(map)
    .filter((k) => k.startsWith(prefix))
    .map((k) => parseInt(k.slice(prefix.length), 10))
    .filter((n) => !Number.isNaN(n))
    .sort((a, b) => a - b);
}
