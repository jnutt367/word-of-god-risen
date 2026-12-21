/* Reading progress: persisted per-chapter read state in localStorage.
 * Keyed by "slug::chapterIndex" so it survives content edits.
 *
 * THE BACKUP (Dec 20, 2026): this store is a lifetime record — a
 * reader's whole history of chapters read — and it lives only on
 * the reader's own device (chapter sets never leave the device;
 * see HEARTBEAT.md). On Dec 20, Jason's phone lost both lifetime
 * stores device-side — no app code deletes them; the browser's
 * storage went away under them — hours after his whole-Bible
 * completion had registered from those very sets. So every save
 * also writes a timestamped backup copy under a sibling key, and
 * load self-heals: an empty or corrupt primary restores from a
 * non-empty backup. The backup obeys the house's never-shrink
 * discipline — a save smaller than the backup never overwrites
 * it — so the healing copy can only grow, and an empty persist
 * after a wipe cannot erase the spare before the next load heals
 * from it. A non-empty primary always wins. All on-device;
 * nothing new ever leaves the phone.
 */
export interface ProgressEntry {
  title: string;
  at: number;
}

export type ProgressMap = Record<string, ProgressEntry>;

const STORE_KEY = "wogr_progress_v2";
const BACKUP_KEY = "wogr_progress_v2__backup";

interface StoreBackup {
  savedAt: number;
  map: ProgressMap;
}

export const chapterKey = (slug: string, idx: number) => `${slug}::${idx}`;

/** Parse a stored map; null when absent, corrupt, or not a map. */
function parseMap(raw: string | null): ProgressMap | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as ProgressMap;
  } catch {
    return null;
  }
}

/** The backup's map, or null when there is no usable backup. */
function loadBackupMap(): ProgressMap | null {
  try {
    const parsed: unknown = JSON.parse(safeGet(BACKUP_KEY) || "null");
    const map = (parsed as StoreBackup | null)?.map;
    if (!map || typeof map !== "object" || Array.isArray(map)) return null;
    return Object.keys(map).length > 0 ? map : null;
  } catch {
    return null;
  }
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function loadProgress(): ProgressMap {
  if (typeof window === "undefined") return {};
  const primary = parseMap(safeGet(STORE_KEY));
  if (primary && Object.keys(primary).length > 0) return primary;
  // Primary empty or unreadable — heal from the backup if it
  // holds the reader's history, and put the primary right.
  const backup = loadBackupMap();
  if (backup) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(backup));
    } catch {
      /* the restored map is returned either way */
    }
    return backup;
  }
  return primary ?? {};
}

export function saveProgress(map: ProgressMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(map));
  } catch {
    /* storage unavailable — progress just won't persist */
  }
  // The backup, under never-shrink: only a save at least as large
  // as the backup's map may replace it.
  try {
    const current = loadBackupMap();
    const currentSize = current ? Object.keys(current).length : 0;
    if (Object.keys(map).length >= currentSize) {
      const backup: StoreBackup = { savedAt: Date.now(), map };
      window.localStorage.setItem(BACKUP_KEY, JSON.stringify(backup));
    }
  } catch {
    /* the backup is best-effort — the primary already saved */
  }
}

export function readOnPage(map: ProgressMap, slug: string): number[] {
  const prefix = `${slug}::`;
  return Object.keys(map)
    .filter((k) => k.startsWith(prefix))
    .map((k) => parseInt(k.slice(prefix.length), 10))
    .filter((n) => !Number.isNaN(n))
    .sort((a, b) => a - b);
}

export function lastRead(map: ProgressMap): {
  slug: string;
  idx: number;
  title: string;
  at: number;
} | null {
  let best: { slug: string; idx: number; title: string; at: number } | null =
    null;
  for (const k of Object.keys(map)) {
    const sep = k.lastIndexOf("::");
    if (sep < 0) continue;
    const entry = map[k];
    if (!best || (entry.at || 0) > best.at) {
      best = {
        slug: k.slice(0, sep),
        idx: parseInt(k.slice(sep + 2), 10),
        title: entry.title || "",
        at: entry.at || 0,
      };
    }
  }
  return best;
}
