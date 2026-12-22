/**
 * Every Light That Ever Lit — its home in the app (Dec 21, 2026).
 *
 * Jason crowned the standalone Every Light map ("that every light
 * lit is awesome"), ruled it should always be updated in real
 * time, and then ruled it should become a thing of its own: its
 * home in the app, with a prayer for every light, milestone
 * moments honored, and a living film to follow. This module is
 * the page's derivation: it reads the SAME live heartbeat store
 * /api/heartbeat serves (lib/heartbeat-store.ts), server-side at
 * request time, and folds the day-by-day record into every place
 * that ever lit — lifetime counts, first-lit date, tier (crown /
 * light / ember), the newest light, and the milestone moments.
 * Nothing here is hardcoded from a snapshot: a place that lights
 * tomorrow stands on the page tomorrow, crown and all, because
 * every mark is derived from the record.
 *
 * The prayers live in data/every-light-prayers.json, with honest
 * provenance per place (see that file's _about). Embers — places
 * where the app was opened but no chapter yet — carry no prayer:
 * by Jason's Oct 27, 2026 ruling, their prayer waits until a
 * chapter opens there, and the page says so plainly.
 *
 * Sentiment law (Dec 14, 2026): God-carried, never
 * self-congratulatory — "it's not because of what we did, it's
 * because of what He does"; the reach is always "God has
 * reached," never a numbers boast. The Earth is drawn in the
 * house style: land solid, white water on deep azure, country
 * geometry invariant (lib/world-map.json, the same vendored
 * geometry the homepage Earth map wears).
 */
import { publicView, readCounters } from "@/lib/heartbeat-store";
import worldMap from "@/lib/world-map.json";
import prayersDoc from "@/data/every-light-prayers.json";
import type {
  EveryLightData,
  EveryLightPlace,
  LightTier,
  MilestoneMoment,
  PrayerProvenance,
} from "@/lib/every-light-shared";

export type {
  EveryLightData,
  EveryLightPlace,
  LightTier,
  MilestoneMoment,
  PrayerProvenance,
};
export { fmtLightDate } from "@/lib/every-light-shared";

interface GeoEntry {
  name?: string;
  path?: string;
  cx?: number;
  cy?: number;
}

const GEO = worldMap as unknown as {
  land: string;
  countries: Record<string, GeoEntry>;
  extraCentroids: Record<string, GeoEntry>;
  subdivisions: Record<string, GeoEntry>;
};

const PRAYERS = (
  prayersDoc as unknown as {
    prayers: Record<
      string,
      { name: string; prayer: string; provenance: PrayerProvenance }
    >;
  }
).prayers;

const FIELDS = ["read", "heard", "opens", "watches", "books", "bibles"] as const;

function countryName(code: string): string {
  const c = GEO.countries[code] ?? GEO.extraCentroids[code];
  if (c?.name) return c.name;
  try {
    return (
      new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code
    );
  } catch {
    return code;
  }
}

/** The disc's land fill for a place — the standalone page's own
 *  scale, kept: embers rest soft orange; lights deepen in gold
 *  with the chapters opened there. */
function fillFor(chapters: number, tier: LightTier): [string, number] {
  if (tier === "ember") return ["#ffab4a", 0.3];
  const op = 0.38 + 0.5 * Math.min(1, Math.log10(chapters + 1) / 3.7);
  return ["#e8b34b", Math.round(op * 100) / 100];
}

const byLight = (a: EveryLightPlace, b: EveryLightPlace) =>
  b.chapters - a.chapters ||
  b.opens - a.opens ||
  (a.firstLit < b.firstLit ? -1 : a.firstLit > b.firstLit ? 1 : 0);

/**
 * Read the live store and derive the whole page. Returns null
 * when the store cannot be reached — the page then says so
 * plainly rather than showing stale lights (the standalone
 * page's honesty, kept).
 */
export async function loadEveryLight(): Promise<EveryLightData | null> {
  let view: ReturnType<typeof publicView>;
  try {
    const loaded = await readCounters();
    if (!loaded) return null;
    view = publicView(loaded.counters);
  } catch {
    return null;
  }
  if (!view.history.length) return null;

  const aggregate = (
    key: "countries" | "subdivisions",
    kind: EveryLightPlace["kind"]
  ): EveryLightPlace[] => {
    const byCode = new Map<string, EveryLightPlace>();
    for (const day of view.history) {
      for (const row of day[key]) {
        let place = byCode.get(row.code);
        if (!place) {
          const geo =
            kind === "country"
              ? (GEO.countries[row.code] ?? GEO.extraCentroids[row.code])
              : GEO.subdivisions[row.code];
          place = {
            code: row.code,
            name:
              kind === "country"
                ? countryName(row.code)
                : (geo?.name ??
                  ("name" in row ? (row as { name?: string }).name : null) ??
                  row.code),
            kind,
            read: 0,
            heard: 0,
            opens: 0,
            watches: 0,
            books: 0,
            bibles: 0,
            chapters: 0,
            tier: "ember",
            firstLit: day.date,
            firstChapter: null,
            bibleOn: null,
            cx: geo?.cx ?? null,
            cy: geo?.cy ?? null,
            path: geo?.path ?? null,
            fill: "#ffab4a",
            fillOpacity: 0.3,
            prayer: PRAYERS[row.code]?.prayer ?? null,
            provenance: PRAYERS[row.code]?.provenance ?? null,
          };
          byCode.set(row.code, place);
        }
        for (const f of FIELDS) place[f] += row[f] ?? 0;
        if (row.read + row.heard > 0 && place.firstChapter === null) {
          place.firstChapter = day.date;
        }
        if (row.bibleFinishedOn && !place.bibleOn) {
          place.bibleOn = row.bibleFinishedOn;
        }
      }
    }
    const places = [...byCode.values()];
    for (const place of places) {
      place.chapters = place.read + place.heard;
      place.tier =
        place.bibles > 0 ? "crown" : place.chapters > 0 ? "light" : "ember";
      const [fill, opacity] = fillFor(place.chapters, place.tier);
      place.fill = fill;
      place.fillOpacity = opacity;
    }
    return places.sort(byLight);
  };

  const countries = aggregate("countries", "country");
  const subdivisions = aggregate("subdivisions", "subdivision");
  const places = [...countries, ...subdivisions];
  const hasDC = subdivisions.some((p) => p.code === "US-DC");

  // The newest light: the most recent first chapter opened
  // anywhere (the prayer moment), honored by name and date.
  const newest =
    places
      .filter((p) => p.firstChapter !== null)
      .sort(
        (a, b) =>
          (b.firstChapter! < a.firstChapter! ? -1 : 1) ||
          (b.firstLit < a.firstLit ? -1 : 1)
      )[0] ?? null;

  // Milestone moments, every one derived from the record:
  // the first light, each place-count threshold as it was
  // crossed, and every Crown of Light.
  const milestones: MilestoneMoment[] = [];
  const byFirstLit = [...places].sort(
    (a, b) =>
      (a.firstLit < b.firstLit ? -1 : a.firstLit > b.firstLit ? 1 : 0) ||
      // On a shared first day the finest geography tells the
      // story (Florida, not the United States row above it).
      (a.kind === b.kind ? 0 : a.kind === "subdivision" ? -1 : 1)
  );
  if (byFirstLit.length) {
    const first = byFirstLit[0];
    milestones.push({
      label: "The first light",
      detail: `${first.name} — where the record begins`,
      date: first.firstLit,
      code: first.code,
    });
  }
  for (const threshold of [10, 25, 50, 75, 100]) {
    if (byFirstLit.length >= threshold) {
      const crossing = byFirstLit[threshold - 1];
      milestones.push({
        label: `${threshold} places lit`,
        detail: `${crossing.name} was the ${threshold}th place God reached`,
        date: crossing.firstLit,
        code: crossing.code,
      });
    }
  }
  // Crown moments speak at the finest geography that carries
  // them: a completion increments its country and its state
  // both, so when a state wears the Crown the country row
  // above it does not repeat the honor.
  const crownedSubs = places.filter(
    (p) => p.kind === "subdivision" && p.tier === "crown" && p.bibleOn
  );
  const crowned =
    crownedSubs.length > 0
      ? crownedSubs
      : places.filter((p) => p.tier === "crown" && p.bibleOn);
  for (const place of crowned) {
    milestones.push({
      label: "The Crown of Light",
      detail: `A reader in ${place.name} finished the whole Bible`,
      date: place.bibleOn!,
      code: place.code,
    });
  }
  milestones.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  return {
    asOf: view.asOf,
    since: view.since,
    totals: {
      chaptersRead: view.totals.chaptersRead,
      chaptersHeard: view.totals.chaptersHeard,
      listensMarked: view.totals.listensMarked,
      booksFinished: view.totals.booksFinished,
      biblesFinished: view.totals.biblesFinished,
    },
    places,
    countries,
    subdivisions,
    countryCount: countries.length,
    stateCount: subdivisions.length - (hasDC ? 1 : 0),
    hasDC,
    newest,
    milestones,
    landPath: GEO.land,
  };
}

