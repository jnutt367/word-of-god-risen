import { NextResponse } from "next/server";
import {
  incrementCounters,
  publicView,
  readCounters,
  type BeatKind,
} from "@/lib/heartbeat-store";
import { subdivisionCode } from "@/lib/subdivisions";
import snapshot from "@/data/heartbeat.json";

/**
 * The Bible Heartbeat — live counting endpoint (v3, subdivisions v3.1).
 *
 * GET  → the current live totals (Blob counters), today's bucket,
 *        today's country rows, and today's subdivision rows (full
 *        ISO 3166-2 codes — "US-FL" style). Falls back to the
 *        checked-in snapshot (live: false) whenever the store is
 *        unreachable or not configured, so the homepage never
 *        depends on the store.
 * POST → one anonymous beat: { "type": "read" | "listen" |
 *        "listen_complete" | "book" | "listened_marked" |
 *        "open" | "watch" | "bible" }. The body carries nothing
 *        else — no book, no chapter, no identity. "bible" is a
 *        whole Bible completed (Dec 20, 2026): the reader's own
 *        device found its read∪listened sets covering all 1,189
 *        canon chapters and fired once, ever — counted exactly
 *        like "book" (a lifetime total plus the finish's place
 *        in the day record), never as chapter activity. "open" is the app itself
 *        being opened (Oct 27, 2026) — its own count beside
 *        read/heard, never inside them; a place whose only beats
 *        are opens rests on the map as an ember.
 *        "watch" is a video actually playing in the app
 *        (Oct 29, 2026) — its own count beside read/heard, never
 *        inside them, attributed to its place like a read; on
 *        the map a place with watches wears a gold heart, never
 *        a light, and a row's chapter total excludes watches, so
 *        a watch is never chapter activity (the new-place prayer
 *        trigger included).
 *        "listened_marked" is the reader's own tap on "I listened to
 *        this chapter" — counted in its own total, never folded into
 *        the measured listen_complete count (see HEARTBEAT.md). The
 *        reader's country is
 *        derived here from Vercel's edge header (x-vercel-ip-country);
 *        the subdivision comes from x-vercel-ip-country-region,
 *        sanitized per country by lib/subdivisions.ts (v3.1: US
 *        readers → their state, 50 states + DC only) and keyed
 *        generically as an ISO 3166-2 code, never a US-specific
 *        field. Both are aggregate counts only — the IP itself is
 *        never read or stored, and no other header is kept.
 *
 * See HEARTBEAT.md for the schema, merge rule, and known limits.
 */

export const dynamic = "force-dynamic";

const NO_STORE = {
  "Cache-Control": "no-store",
  // The heartbeat is public, anonymous, aggregate-only data — let the
  // Every Light map (jnutt367.github.io) read it live from the browser.
  "Access-Control-Allow-Origin": "*",
};
const KINDS = new Set<BeatKind>([
  "read",
  "listen",
  "listen_complete",
  "book",
  "listened_marked",
  "open",
  "watch",
  "bible",
  "tv_open",
  "tv_play",
  "amen",
]);

interface SnapshotShape {
  since: string;
  totals: {
    chaptersRead: number;
    chaptersHeard: number;
    listensCompleted: number;
    booksFinished: number;
    /** The checked-in snapshot predates the whole-Bible count. */
    biblesFinished?: number;
    /** The checked-in snapshot predates the marked count. */
    listensMarked?: number;
    /** The checked-in snapshot predates the opens count. */
    opens?: number;
    /** The checked-in snapshot predates the watch count. */
    videosWatched?: number;
    tvOpens?: number;
    tvPlays?: number;
    amens?: number;
  };
  today: {
    date: string;
    chaptersRead: number;
    chaptersHeard: number;
    opens?: number;
    videosWatched?: number;
    tvOpens?: number;
    tvPlays?: number;
    amens?: number;
  };
}

function snapshotFallback() {
  const snap = snapshot as SnapshotShape;
  return NextResponse.json(
    {
      live: false,
      asOf: null,
      since: snap.since,
      totals: {
        ...snap.totals,
        biblesFinished: snap.totals.biblesFinished ?? 0,
        listensMarked: snap.totals.listensMarked ?? 0,
        opens: snap.totals.opens ?? 0,
        videosWatched: snap.totals.videosWatched ?? 0,
        tvOpens: snap.totals.tvOpens ?? 0,
        tvPlays: snap.totals.tvPlays ?? 0,
        amens: snap.totals.amens ?? 0,
      },
      today: {
        ...snap.today,
        listensMarked: 0,
        opens: snap.today.opens ?? 0,
        videosWatched: snap.today.videosWatched ?? 0,
        tvOpens: snap.today.tvOpens ?? 0,
        tvPlays: snap.today.tvPlays ?? 0,
        amens: snap.today.amens ?? 0,
        booksFinished: 0,
        biblesFinished: 0,
      },
      tvFilms: [],
      countries: [],
      subdivisions: [],
    },
    { headers: NO_STORE }
  );
}

export async function GET() {
  try {
    const loaded = await readCounters();
    if (!loaded) return snapshotFallback();
    return NextResponse.json(publicView(loaded.counters), { headers: NO_STORE });
  } catch (err) {
    // The snapshot fallback keeps the homepage whole; the log keeps
    // the cause, so a silent store failure is never silent twice.
    console.error("[heartbeat] live read failed; serving snapshot:", err);
    return snapshotFallback();
  }
}

/** Country of the reader's connection, from Vercel's edge — alpha-2
 *  only, pseudo-codes ("XX" unknown, Tor, etc.) dropped. */
function readerCountry(req: Request): string | null {
  const cc = (req.headers.get("x-vercel-ip-country") || "").toUpperCase();
  return /^[A-Z]{2}$/.test(cc) && cc !== "XX" ? cc : null;
}

/** Subdivision of the reader's connection as a full ISO 3166-2 code
 *  ("US-FL"), from Vercel's edge region header — sanitized hard by
 *  lib/subdivisions.ts (v3.1: US readers only, 50 states + DC;
 *  territories and malformed values dropped). Countries without a
 *  registered sanitizer yield null; the header's raw value is never
 *  stored anywhere. */
function readerSubdivision(req: Request, country: string | null): string | null {
  return subdivisionCode(country, req.headers.get("x-vercel-ip-country-region"));
}

export async function POST(req: Request) {
  let kind: string | undefined;
  let videoId: string | null = null;
  try {
    const body = (await req.json()) as { type?: unknown; video?: unknown };
    kind = typeof body?.type === "string" ? body.type : undefined;
    /* Per-film count (Jan 1, 2027): the film's public video id
       only, on tv_play beats only — no identity rides with it. */
    if (kind === "tv_play" && typeof body?.video === "string" &&
        /^[A-Za-z0-9_-]{6,20}$/.test(body.video)) {
      videoId = body.video;
    }
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!kind || !KINDS.has(kind as BeatKind)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    const country = readerCountry(req);
    const updated = await incrementCounters(
      kind as BeatKind,
      country,
      readerSubdivision(req, country),
      videoId
    );
    if (!updated) {
      console.error(
        `[heartbeat] beat dropped: incrementCounters returned null (kind: ${kind})`
      );
      return NextResponse.json({ ok: false, live: false }, { status: 503 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[heartbeat] beat failed with an error:", err);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
