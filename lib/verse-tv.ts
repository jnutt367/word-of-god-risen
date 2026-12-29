import type { DailyVerse } from "@/lib/daily-verses";
import { getVideosForChapter } from "@/lib/videos";

/**
 * Films that pertain to today's verse (Jason, Dec 29, 2026):
 * the catalog is data/videos.json, mapped book -> chapter ->
 * films. A film attaches when it sits on the verse's own
 * chapter — the same Scripture, never a loose theme match.
 * Widescreen companions lead on the TV; Shorts keep their
 * vertical shape. No match means no shelf: the verse stands
 * on its own with its chapter doors.
 */
export interface VerseTvFilm {
  title: string;
  note: string;
  videoId: string;
  vertical?: boolean;
  thumb?: string;
  thumbAlt?: string;
  passage: string;
}

export function verseTvFilms(verse: DailyVerse): VerseTvFilm[] {
  const m = verse.href.match(/^\/book\/([a-z0-9-]+)\/(\d+)$/);
  if (!m) return [];
  const [, slug, idx] = m;
  return getVideosForChapter(slug, Number(idx)).map((v) => ({
    title: v.widescreen?.title ?? `${v.title} — ${v.verse}`,
    note: `Watch with today's verse · ${v.verse}`,
    videoId: v.widescreen?.id ?? v.id,
    vertical: v.widescreen ? undefined : true,
    thumb: v.thumb,
    thumbAlt: v.thumbAlt ?? `${v.title} film art — ${v.verse}`,
    passage: v.verse,
  }));
}
