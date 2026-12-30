"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { beatAmen, isAmenLeft } from "@/lib/heartbeat";

interface Props {
  /** The verse date this Amen belongs to (YYYY-MM-DD). */
  dateKey: string;
  /** Verse reference, for the accessible label. */
  reference: string;
  /** Only today's page can honestly show today's Amen count. */
  showTodayCount?: boolean;
}

type AmenState = "ready" | "sending" | "received" | "failed";

/**
 * The quiet Amen under the Verse of the Day (Dec 30, 2026).
 *
 * Jason caught the page promising "Leave an Amen below" with no
 * Amen anywhere to leave. This is the control the words promised:
 * one tap, counted only in the anonymous heartbeat aggregate
 * (`amens` — no name, account, place, or tracking), then the
 * button rests in its received state for that verse date on this
 * device. If the counter cannot be reached, it says so plainly
 * and lets the reader try again; it never fakes a received Amen.
 */
export default function VerseAmenButton({
  dateKey,
  reference,
  showTodayCount = false,
}: Props) {
  const [state, setState] = useState<AmenState>("ready");
  const [todayCount, setTodayCount] = useState<number | null>(null);

  // The device's own resting mark, read as external state so the
  // server render and first client render agree, then the received
  // state settles in without a hydration mismatch.
  const alreadyLeft = useSyncExternalStore(
    () => () => {},
    () => isAmenLeft(dateKey),
    () => false,
  );

  useEffect(() => {
    if (!showTodayCount) return;
    let cancelled = false;
    void fetch("/api/heartbeat", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { today?: { amens?: unknown } } | null) => {
        const n = Number(data?.today?.amens);
        if (!cancelled && Number.isFinite(n) && n >= 0) setTodayCount(n);
      })
      .catch(() => {
        /* no count shown rather than a guessed one */
      });
    return () => {
      cancelled = true;
    };
  }, [showTodayCount]);

  async function leaveAmen() {
    if (state === "sending" || state === "received" || alreadyLeft) return;
    setState("sending");
    const counted = await beatAmen(dateKey);
    if (counted) {
      setState("received");
      setTodayCount((n) => (n === null ? n : n + 1));
    } else {
      setState("failed");
    }
  }

  const received = alreadyLeft || state === "received";

  return (
    <div className="mt-4 text-center">
      <button
        type="button"
        onClick={leaveAmen}
        disabled={state === "sending" || received}
        aria-pressed={received}
        aria-label={
          received
            ? `Amen received for ${reference}. Thank you, family.`
            : `Leave an Amen for ${reference}`
        }
        className="min-h-14 rounded-full border border-gold-500/55 bg-gold-500/15 px-8 py-3 text-base font-semibold text-gold-200 transition-colors motion-reduce:transition-none hover:bg-gold-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 disabled:cursor-default disabled:opacity-80"
      >
        {state === "sending"
          ? "Leaving your Amen…"
          : received
            ? "Amen received — thank you, family"
            : "Leave an Amen"}
      </button>
      <p aria-live="polite" className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-sage-300">
        {state === "failed"
          ? "That Amen did not go through. Please tap once more."
          : todayCount !== null
            ? `${todayCount} ${todayCount === 1 ? "Amen" : "Amens"} left today, counted anonymously — no name, no account.`
            : "Counted anonymously — no name, no account."}
      </p>
    </div>
  );
}
