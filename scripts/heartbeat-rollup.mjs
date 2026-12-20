#!/usr/bin/env node
/**
 * Bible Heartbeat roll-up — refreshes data/heartbeat.json from the site's
 * own Vercel Analytics event totals. Run alongside the Field Report
 * heartbeat (daily), then commit + push: the deploy IS the refresh.
 *
 * The operator (Judah, in the heartbeat run) first queries all-time
 * custom-event counts from Vercel Analytics — via the Vercel connector
 * (count_events / aggregate_events) or the dashboard — and writes them
 * to a counts file:
 *
 *   {
 *     "through": "2026-10-16",                    // last counted day (YYYY-MM-DD)
 *     "totals": {                                  // CUMULATIVE, all time
 *       "chapter_read": 128,
 *       "chapter_listen_start": 74,
 *       "chapter_listen_complete": 51,
 *       "book_complete": 3,
 *       "bible_complete": 0
 *     },
 *     "today": { "date": "2026-10-16", "chapter_read": 12, "chapter_listen_start": 5 },
 *     "countries": [
 *       { "code": "PH", "name": "Philippines", "read": 20, "heard": 12 },
 *       { "code": "US", "name": "United States", "read": 84, "heard": 31 }
 *     ],
 *     "countriesWindow": "this week",
 *     "countriesSource": "Where readers visit from — this app's Vercel Web Analytics, past 7 days.",
 *     "recent": [{ "book": "Genesis", "chapter": 3, "kind": "read", "date": "2026-10-16" }]
 *   }
 *
 * Country rows (v2): "code" is the ISO 3166-1 alpha-2 code (needed to
 * place the country's light on the map; rows without a resolvable code
 * still appear in the labeled list). "read"/"heard" are chapter counts
 * for the SAME window named in "countriesWindow" — the label printed on
 * the page next to every count, so the window must match what was
 * actually queried. Source them ONLY from this app's own Vercel Web
 * Analytics geography (dashboard → Analytics → Visitors → Country, or
 * the connector's country breakdown of this project's analytics):
 * country-level aggregates only — no cities, no IPs, no per-visitor
 * rows, per the no-tracking posture. NEVER substitute another
 * property's audience (e.g. the YouTube channel's analytics): sources
 * never mix, and a country is plotted only when this app's own count
 * gathered it.
 *
 * Only "through" and "totals" are required; the rest replace the
 * snapshot's matching fields when present and are left alone when not.
 * Numbers are copied, never computed from other numbers — if a count
 * can't be verified, leave it out and the snapshot keeps its last
 * honest value.
 *
 * THE MERGE RULE (v3 — reconciling the live Blob counters):
 * Since Oct 15, 2026 every beat counts through both doors at once —
 * the Analytics events above AND the live counters behind
 * GET /api/heartbeat (see "live" below). The snapshot's published
 * totals are, field by field, the GREATER of the Analytics all-time
 * totals and the live counters:
 *
 *     published = max(analytics, live)
 *
 * Analytics is the floor: it heard every beat since the counting
 * began — including beats from before the Blob store existed (Jason's
 * John 15 read on day one went to Analytics only) — so no counted
 * chapter is ever lost. The live counters can only add what Analytics
 * somehow missed, never subtract; and because both doors hear the
 * same beats behind the same dedupe, the max can never double-count.
 * The same max applies to "today" when the live bucket's date matches
 * the snapshot's. Feed the live side by saving the JSON of
 * GET https://word-of-god-risen.vercel.app/api/heartbeat into the
 * counts file as "live": { "totals": {...}, "today": {...} } (the
 * endpoint's own field names — chaptersRead/chaptersHeard/
 * listensCompleted/booksFinished — are used verbatim there).
 *
 * Usage: node scripts/heartbeat-rollup.mjs <counts.json>
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const snapshotPath = join(here, "..", "data", "heartbeat.json");

const inputPath = process.argv[2];
if (!inputPath) {
  console.error("usage: node scripts/heartbeat-rollup.mjs <counts.json>");
  process.exit(1);
}

const input = JSON.parse(readFileSync(inputPath, "utf8"));
const snap = JSON.parse(readFileSync(snapshotPath, "utf8"));

if (!input.through || !input.totals) {
  console.error('counts file must carry "through" and "totals"');
  process.exit(1);
}

const num = (v) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

// Whole Bibles completed (Dec 20, 2026): the analytics door
// hears "bible_complete" (fired once ever per device by
// lib/bible-complete.ts) and the live door counts the same beat
// as totals.biblesFinished. Unlike the fields above — rebuilt
// from the counts file wholesale — this one NEVER shrinks: a
// counts file that predates the event (or a query that missed
// it) must not un-finish a Bible, so the snapshot's standing
// value is a floor the analytics count can only raise, and the
// live merge below raises it further by the same max rule.
const prevBiblesFinished = num(snap.totals.biblesFinished);

snap.totals = {
  chaptersRead: num(input.totals.chapter_read),
  chaptersHeard: num(input.totals.chapter_listen_start),
  listensCompleted: num(input.totals.chapter_listen_complete),
  booksFinished: num(input.totals.book_complete),
  biblesFinished: Math.max(num(input.totals.bible_complete), prevBiblesFinished),
};

if (input.today?.date) {
  snap.today = {
    date: input.today.date,
    chaptersRead: num(input.today.chapter_read),
    chaptersHeard: num(input.today.chapter_listen_start),
  };
}

// Merge rule (v3): the live Blob counters (GET /api/heartbeat, saved
// into the counts file as "live") reconcile field-by-field by MAX —
// Analytics is the floor, the live count can only add, and the same
// beats behind the same dedupe mean the max never double-counts.
if (input.live?.totals) {
  const lt = input.live.totals;
  snap.totals = {
    chaptersRead: Math.max(snap.totals.chaptersRead, num(lt.chaptersRead)),
    chaptersHeard: Math.max(snap.totals.chaptersHeard, num(lt.chaptersHeard)),
    listensCompleted: Math.max(
      snap.totals.listensCompleted,
      num(lt.listensCompleted)
    ),
    booksFinished: Math.max(snap.totals.booksFinished, num(lt.booksFinished)),
    biblesFinished: Math.max(snap.totals.biblesFinished, num(lt.biblesFinished)),
  };
  if (input.live.today?.date && input.live.today.date === snap.today?.date) {
    snap.today = {
      date: snap.today.date,
      chaptersRead: Math.max(snap.today.chaptersRead, num(input.live.today.chaptersRead)),
      chaptersHeard: Math.max(snap.today.chaptersHeard, num(input.live.today.chaptersHeard)),
    };
  }
}
if (Array.isArray(input.countries)) {
  // Normalize + validate country rows (v2 schema): a name is required,
  // counts are floored at zero, rows with nothing counted are dropped,
  // and the list is sorted so the fullest branches list first.
  snap.countries = input.countries
    .map((row) => {
      if (!row || typeof row.name !== "string" || !row.name.trim()) return null;
      const code =
        typeof row.code === "string" && /^[A-Za-z]{2}$/.test(row.code.trim())
          ? row.code.trim().toUpperCase()
          : "";
      return {
        code,
        name: row.name.trim(),
        read: num(row.read ?? row.chaptersRead), // chaptersRead = legacy v1 field
        heard: num(row.heard),
      };
    })
    .filter((row) => row && row.read + row.heard > 0)
    .sort((a, b) => b.read + b.heard - (a.read + a.heard));
}
if (typeof input.countriesWindow === "string") {
  snap.countriesWindow = input.countriesWindow;
}
if (typeof input.countriesSource === "string") {
  snap.countriesSource = input.countriesSource;
}
if (Array.isArray(input.recent)) snap.recent = input.recent.slice(0, 12);
snap.updatedThrough = input.through;

writeFileSync(snapshotPath, JSON.stringify(snap, null, 2) + "\n");
console.log(
  `heartbeat.json → through ${snap.updatedThrough}: ` +
    `${snap.totals.chaptersRead} read · ${snap.totals.chaptersHeard} heard · ` +
    `${snap.totals.booksFinished} books finished · ` +
    `${snap.totals.biblesFinished} whole Bibles finished · ` +
    `${snap.countries?.length ?? 0} countries (${snap.countriesWindow || "no window label"})`
);
