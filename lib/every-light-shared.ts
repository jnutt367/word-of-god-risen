/**
 * Every Light — the shapes the page and its explorer share
 * (Dec 21, 2026). Kept apart from lib/every-light.ts so the
 * client explorer never pulls the server-side heartbeat store
 * into the browser bundle; the derivation lives there, the
 * words both sides speak live here.
 */

export type LightTier = "crown" | "light" | "ember";
export type PrayerProvenance = "posted" | "combined" | "presented" | "written";

export interface EveryLightPlace {
  code: string;
  name: string;
  kind: "country" | "subdivision";
  read: number;
  heard: number;
  opens: number;
  watches: number;
  books: number;
  bibles: number;
  chapters: number;
  tier: LightTier;
  /** First appearance in the record (any activity, opens included). */
  firstLit: string;
  /** First chapter opened there — the prayer moment; null for embers. */
  firstChapter: string | null;
  /** Date a whole Bible was finished there, when the record holds one. */
  bibleOn: string | null;
  /** Disc coordinates (1000×1000 viewBox), null when no centroid is vendored. */
  cx: number | null;
  cy: number | null;
  /** Gold/ember land fill for the disc, derived from the counts. */
  path: string | null;
  fill: string;
  fillOpacity: number;
  prayer: string | null;
  provenance: PrayerProvenance | null;
}

export interface MilestoneMoment {
  label: string;
  detail: string;
  date: string;
  /** Place code to open when tapped, when the moment belongs to a place. */
  code: string | null;
}

export interface EveryLightData {
  asOf: string;
  since: string;
  totals: {
    chaptersRead: number;
    chaptersHeard: number;
    listensMarked: number;
    booksFinished: number;
    biblesFinished: number;
  };
  places: EveryLightPlace[];
  countries: EveryLightPlace[];
  subdivisions: EveryLightPlace[];
  countryCount: number;
  stateCount: number;
  hasDC: boolean;
  newest: EveryLightPlace | null;
  milestones: MilestoneMoment[];
  landPath: string;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-12-21" → "December 21, 2026" (the record's own day, no
 *  timezone drift — the date IS the day it lit). */
export function fmtLightDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
