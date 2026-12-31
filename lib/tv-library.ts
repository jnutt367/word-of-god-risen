/**
 * TruVINE TV library state (Jason, Dec 28, 2026): continue
 * watching, favorites — remembered on THIS device/browser
 * (Fire Stick Silk, Google TV, phone), like the best video
 * library apps, with no account and nothing sent anywhere.
 * A family pauses a film, comes back tomorrow, and the hub
 * offers to resume right where they left off.
 */

export type TvProgress = {
  videoId: string;
  title: string;
  note?: string;
  thumb?: string;
  vertical?: boolean;
  /** Seconds watched / total seconds, as the player reported. */
  position: number;
  duration: number;
  updatedAt: number;
};

export type TvFavorite = {
  /** videoId for films, href for chapter/page cards. */
  key: string;
  videoId?: string;
  href?: string;
  title: string;
  note?: string;
  thumb?: string;
  vertical?: boolean;
  savedAt: number;
};

const PROGRESS_KEY = "wogr:tv-progress";
const WATCHED_KEY = "wogr:tv-watched";
const FAVORITES_KEY = "wogr:tv-favorites";
export const TV_LIBRARY_EVENT = "wogr-tv-library-changed";

/** Resume only when it means something: past the opening, and
 *  not so near the end that the film is effectively finished. */
export function isResumable(p: TvProgress | undefined): boolean {
  if (!p || !p.duration) return false;
  return p.position >= 15 && p.position < p.duration - 20;
}

export function progressPercent(p: TvProgress): number {
  if (!p.duration) return 0;
  return Math.min(100, Math.max(0, Math.round((p.position / p.duration) * 100)));
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}:${String(m % 60).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  return `${m}:${String(r).padStart(2, "0")}`;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* a full/blocked store never breaks the hub */
  }
  window.dispatchEvent(new Event(TV_LIBRARY_EVENT));
}

export function loadProgress(): Record<string, TvProgress> {
  if (typeof window === "undefined") return {};
  return read<Record<string, TvProgress>>(PROGRESS_KEY, {});
}

export function saveProgress(entry: TvProgress) {
  if (typeof window === "undefined" || !entry.videoId) return;
  const all = loadProgress();
  // Finished (or effectively finished): leave Continue Watching.
  if (entry.duration && entry.position >= entry.duration - 20) {
    delete all[entry.videoId];
    recordWatched(entry.videoId, true);
  } else if (entry.position >= 5) {
    all[entry.videoId] = entry;
    if (entry.position >= 15) recordWatched(entry.videoId, false);
  } else {
    return;
  }
  write(PROGRESS_KEY, all);
}

export function clearProgress(videoId: string) {
  if (typeof window === "undefined") return;
  const all = loadProgress();
  if (!(videoId in all)) return;
  delete all[videoId];
  write(PROGRESS_KEY, all);
}

export function loadFavorites(): TvFavorite[] {
  if (typeof window === "undefined") return [];
  return read<TvFavorite[]>(FAVORITES_KEY, []);
}

export function toggleFavorite(fav: Omit<TvFavorite, "savedAt">): boolean {
  if (typeof window === "undefined") return false;
  const all = loadFavorites();
  const exists = all.some((f) => f.key === fav.key);
  write(
    FAVORITES_KEY,
    exists
      ? all.filter((f) => f.key !== fav.key)
      : [{ ...fav, savedAt: Date.now() }, ...all]
  );
  return !exists;
}

/** Watched history for Continue the Journey (Jason, Dec 31, 2026):
 *  remembered on THIS device only, like progress and favorites.
 *  No account, no server profile, nothing sent anywhere. */
export type TvWatched = { videoId: string; finished: boolean; updatedAt: number };

export function loadWatched(): Record<string, TvWatched> {
  if (typeof window === "undefined") return {};
  return read<Record<string, TvWatched>>(WATCHED_KEY, {});
}

export function recordWatched(videoId: string, finished: boolean) {
  if (typeof window === "undefined" || !videoId) return;
  const all = loadWatched();
  const prev = all[videoId];
  all[videoId] = {
    videoId,
    finished: finished || (prev?.finished ?? false),
    updatedAt: Date.now(),
  };
  write(WATCHED_KEY, all);
}
