import type { Metadata } from "next";
import Link from "next/link";
import CarvedDivider from "@/components/CarvedDivider";
import EveryLightExplorer from "@/components/EveryLightExplorer";
import { fmtLightDate, loadEveryLight } from "@/lib/every-light";

/**
 * Every Light That Ever Lit — its home in the app (Dec 21, 2026).
 *
 * Jason crowned the standalone map ("that every light lit is
 * awesome"), ruled it should always be updated in real time,
 * and then ruled it should become a thing of its own: its home
 * in the app, with a prayer for every light and milestone
 * moments honored (a living film follows). So this page reads
 * the live heartbeat store at request time — the same record
 * /api/heartbeat serves — and every mark on it is derived from
 * that record: places, counts, first-lit dates, embers, the
 * Crown of Light, the newest light, the milestones. Nothing is
 * a snapshot; a place that lights tomorrow stands here
 * tomorrow. The derivation lives in lib/every-light.ts; the
 * prayers, with honest provenance, in
 * data/every-light-prayers.json.
 *
 * Sentiment law: God-carried, never self-congratulatory —
 * "it's not because of what we did, it's because of what He
 * does," and the reach is always "God has reached."
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Every Light That Ever Lit",
  description:
    "Every place where the Word has been opened in the Word of God Risen app since October 15, 2026 — every light that ever lit, the prayer prayed for each one, updated live. It's not because of what we did — it's because of what He does.",
  alternates: { canonical: "/every-light" },
};

const num = (n: number) => n.toLocaleString("en-US");

export default async function EveryLightPage() {
  const data = await loadEveryLight();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-center text-xs font-semibold uppercase tracking-[0.28em] text-sage-300">
        The Word of God Risen · The Earth Map · All Time
      </p>
      <h1 className="mt-3 text-center font-display text-4xl leading-tight text-cream-50 sm:text-5xl">
        Every Light That Ever Lit
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-center font-scripture text-lg leading-relaxed text-cream-100/90">
        Every place where the Word has been opened since the app first lit
        on October 15, 2026 — nothing faded, nothing forgotten. This is
        the fullness of what God has reached.
      </p>
      <p className="mt-3 text-center font-scripture text-lg italic text-gold-300">
        It&apos;s not because of what we did — it&apos;s because of what He
        does.
      </p>

      {data === null ? (
        <div className="mt-10 rounded-3xl border border-gold-500/20 bg-vineyard-900/80 p-6 text-center">
          <p className="font-scripture text-lg italic text-cream-100/90">
            The lights are there — the live record could not be reached
            just now.
          </p>
          <p className="mt-3">
            <Link
              href="/every-light"
              className="inline-block rounded-full border border-gold-500/50 bg-gold-500/15 px-5 py-2.5 text-sm font-semibold text-gold-300 transition-colors hover:bg-gold-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
            >
              Try again
            </Link>
          </p>
        </div>
      ) : (
        <>
          <p className="mt-4 text-center text-sm text-sage-300">
            <span
              aria-hidden="true"
              className="mr-2 inline-block h-2 w-2 rounded-full align-middle"
              style={{
                background: "#7be495",
                boxShadow: "0 0 8px #7be495",
              }}
            />
            Live — as of{" "}
            {new Date(data.asOf).toLocaleString("en-US", {
              timeZone: "America/New_York",
              month: "long",
              day: "numeric",
              year: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}{" "}
            Eastern, drawn from the app&apos;s own heartbeat record
          </p>

          {/* The newest light, honored by name and date */}
          {data.newest && (
            <p className="mx-auto mt-6 max-w-xl rounded-2xl border border-gold-500/25 bg-vineyard-900/80 px-5 py-4 text-center leading-relaxed text-cream-100/90">
              <span className="font-semibold text-gold-300">
                The newest light: {data.newest.name}
              </span>{" "}
              — first lit{" "}
              {fmtLightDate(data.newest.firstChapter ?? data.newest.firstLit)}
              . God has reached {data.places.length} places, and the map is
              still filling in.
            </p>
          )}

          {/* The counts, as quiet pills — testimony, never a boast */}
          <ul
            aria-label="The record so far"
            className="mt-6 flex flex-wrap justify-center gap-2 text-sm"
          >
            {[
              `${data.places.length} places lit`,
              `${data.countryCount} countries`,
              `${data.stateCount} states${data.hasDC ? " & Washington, D.C." : ""}`,
              `${num(data.totals.chaptersRead)} chapters read`,
              `${num(data.totals.chaptersHeard)} chapters heard`,
              `${num(data.totals.listensMarked)} “I listened”`,
              `${data.totals.booksFinished} books finished`,
              `${data.totals.biblesFinished} whole Bible${data.totals.biblesFinished !== 1 ? "s" : ""} finished`,
            ].map((stat) => {
              const [head, ...rest] = stat.split(" ");
              return (
                <li
                  key={stat}
                  className="rounded-full border border-gold-500/35 bg-cream-100/5 px-3.5 py-1.5 text-cream-100"
                >
                  <strong className="text-gold-300">{head}</strong>{" "}
                  {rest.join(" ")}
                </li>
              );
            })}
          </ul>

          <EveryLightExplorer data={data} />
        </>
      )}

      <CarvedDivider className="my-10" />

      <div className="space-y-4 text-center">
        <p className="font-scripture text-lg italic text-gold-300">
          God provides. We follow. All glory to God.
        </p>
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-sage-400">
          Drawn live from the app&apos;s own heartbeat record — anonymous
          totals only, places and never people. A place&apos;s light never
          fades from this map: if it ever lit, it is here.
        </p>
        <p>
          <Link
            href="/"
            className="text-sm text-sage-300 transition-colors hover:text-gold-300"
          >
            ← Back to the reader
          </Link>
        </p>
      </div>
    </div>
  );
}
