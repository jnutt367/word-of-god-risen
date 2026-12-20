import type { Metadata } from "next";
import Link from "next/link";
import CarvedDivider from "@/components/CarvedDivider";
import heartbeatSnapshot from "@/data/heartbeat.json";
import { readCounters } from "@/lib/heartbeat-store";

// The "Whole Bibles completed by readers" line below reads the
// LIVE heartbeat counters at request time (see
// wholeBiblesCompleted), so this page renders per request
// rather than at build time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ministry Milestones",
  description:
    "Watch the TruVINE ministry grow — YouTube subscribers, Bible app readers, videos published, and every milestone along the way. Centered on the King, not the crowds.",
  alternates: { canonical: "/milestones" },
};

// Current numbers — updated monthly
// Subscribers: from YouTube Studio | Visitors: from Vercel Analytics
const MILESTONES = {
  subscribers: 700,
  subscriberGoal: 1000,
  // Monthly history (newest last)
  history: [
    { month: "Oct 2026", subscribers: 700, note: "Matthew funnel launches, 53 new subs in one day" },
  ],
  // Ecosystem stats
  videosPublished: 343,
  shortsPublished: 15,
  booksWithOverviews: 8,
  parableShorts: 17,
  audioChapters: 1503,
};

// Whole Bibles completed by readers (Dec 20, 2026) — a LIVE
// count, not one of the monthly numbers above: it reads the
// live heartbeat store at request time — the same counters
// /api/heartbeat serves (lib/heartbeat-store.ts) — so the tile
// shows the count as it stands NOW, not as of the last daily
// roll-up. (As first built it read the roll-up's snapshot,
// data/heartbeat.json, and so lagged a day behind the first
// completion; Jason's ruling the same day — "Milestones shows
// the one now" — moved it to the live store.) The checked-in
// snapshot stands as the floor and the fallback, in the
// never-shrink discipline: if the store is unreachable the
// snapshot answers, and the number shown is never below either
// record. A completion is counted on the reader's own device
// (its read∪listened sets covering all 1,189 canon chapters)
// and arrives as one anonymous beat — totals only, no reader
// named, ever. See HEARTBEAT.md, "The whole Bible".
const WHOLE_BIBLES_SNAPSHOT =
  (heartbeatSnapshot.totals as { biblesFinished?: number }).biblesFinished ?? 0;

async function liveWholeBiblesCompleted(): Promise<number> {
  try {
    const loaded = await readCounters();
    if (loaded) {
      return Math.max(
        loaded.counters.totals.biblesFinished ?? 0,
        WHOLE_BIBLES_SNAPSHOT
      );
    }
  } catch {
    // The snapshot keeps the page whole; the store failure is
    // the API route's to log on its own path.
  }
  return WHOLE_BIBLES_SNAPSHOT;
}

export default async function MilestonesPage() {
  const wholeBiblesCompleted = await liveWholeBiblesCompleted();
  const { subscribers, subscriberGoal, history, videosPublished, shortsPublished, booksWithOverviews, parableShorts, audioChapters } = MILESTONES;
  const progress = Math.round((subscribers / subscriberGoal) * 100);
  const remaining = subscriberGoal - subscribers;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
        Ministry Milestones
      </p>
      <h1 className="mt-2 font-display text-3xl text-cream-50 sm:text-4xl">
        Growing together
      </h1>

      <div className="mt-6 space-y-4 font-scripture text-lg leading-relaxed text-cream-100/90">
        <p>
          This is the story of what God is building through TruVINE — told in
          numbers, but driven by hearts. Every subscriber is a person. Every
          view is a moment with the Word.
        </p>
      </div>

      {/* Subscriber progress */}
      <div className="mt-10 rounded-2xl border border-gold-500/15 bg-vineyard-900 p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl text-cream-100">
            YouTube Family
          </h2>
          <p className="text-sm text-sage-400">
            <a
              href="https://www.youtube.com/@TruVINE365"
              className="text-gold-300 underline"
            >
              @TruVINE365
            </a>
          </p>
        </div>
        <p className="mt-4 font-display text-5xl text-gold-300">
          {subscribers.toLocaleString()}
        </p>
        <p className="mt-1 text-sm text-sage-400">
          subscribers — {remaining} to go until {subscriberGoal.toLocaleString()}
        </p>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-vineyard-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-sage-500">{progress}% of the way to {subscriberGoal.toLocaleString()}</p>
      </div>

      {/* Ecosystem */}
      <div className="mt-8">
        <h2 className="font-display text-xl text-cream-100">
          The ecosystem we&apos;re building
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gold-500/10 bg-vineyard-900/60 p-4">
            <p className="font-display text-3xl text-cream-50">{videosPublished}</p>
            <p className="mt-1 text-xs text-sage-400">Videos published</p>
          </div>
          <div className="rounded-xl border border-gold-500/10 bg-vineyard-900/60 p-4">
            <p className="font-display text-3xl text-cream-50">{shortsPublished}</p>
            <p className="mt-1 text-xs text-sage-400">Shorts live</p>
          </div>
          <div className="rounded-xl border border-gold-500/10 bg-vineyard-900/60 p-4">
            <p className="font-display text-3xl text-cream-50">{booksWithOverviews}</p>
            <p className="mt-1 text-xs text-sage-400">Book overviews</p>
          </div>
          <div className="rounded-xl border border-gold-500/10 bg-vineyard-900/60 p-4">
            <p className="font-display text-3xl text-cream-50">{parableShorts}</p>
            <p className="mt-1 text-xs text-sage-400">Parable Shorts</p>
          </div>
          <div className="rounded-xl border border-gold-500/10 bg-vineyard-900/60 p-4">
            <p className="font-display text-3xl text-cream-50">{audioChapters.toLocaleString()}</p>
            <p className="mt-1 text-xs text-sage-400">Audio chapters</p>
          </div>
          <div className="rounded-xl border border-gold-500/10 bg-vineyard-900/60 p-4">
            <p className="font-display text-3xl text-cream-50">78</p>
            <p className="mt-1 text-xs text-sage-400">Books in the reader</p>
          </div>
          <div className="rounded-xl border border-gold-500/10 bg-vineyard-900/60 p-4">
            <p className="font-display text-3xl text-cream-50">{wholeBiblesCompleted.toLocaleString()}</p>
            <p className="mt-1 text-xs text-sage-400">Whole Bibles completed by readers</p>
          </div>
        </div>
      </div>

      {/* Journey */}
      <div className="mt-10">
        <h2 className="font-display text-xl text-cream-100">The journey</h2>
        <div className="mt-4 space-y-4">
          {history.map((entry) => (
            <div
              key={entry.month}
              className="rounded-xl border border-gold-500/10 bg-vineyard-900/40 p-4"
            >
              <div className="flex items-baseline justify-between">
                <p className="text-sm font-semibold text-gold-300">{entry.month}</p>
                <p className="font-display text-2xl text-cream-50">
                  {entry.subscribers.toLocaleString()}
                </p>
              </div>
              <p className="mt-1 text-sm text-sage-400">{entry.note}</p>
            </div>
          ))}
        </div>
      </div>

      <CarvedDivider className="my-10" />

      <div className="space-y-4 font-scripture text-lg leading-relaxed text-cream-100/90">
        <p>
          Thank you — for watching, for reading, for sharing, for being part
          of this family. Every number above is a person, and every person
          matters. We don&apos;t take a single one of you for granted.
        </p>
        <p>
          &ldquo;And we know that in all things God works for the good of those
          who love him, who have been called according to his purpose.&rdquo;
          (Romans 8:28)
        </p>
        <p className="text-base text-sage-400">
          Updated monthly. Centered on the King, not the crowds.
        </p>
      </div>

      <div className="mt-8">
        <Link href="/" className="text-sm text-sage-300 hover:text-gold-300">
          ← Back to the reader
        </Link>
      </div>
    </div>
  );
}
