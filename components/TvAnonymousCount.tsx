"use client";

import { useEffect, useState } from "react";
import { beatTvOpen } from "@/lib/heartbeat";

/**
 * Jesus TV's quiet count (Jason, Dec 28, 2026 — "accurately count
 * how many people have seen it but not track them just like the
 * app"). Same heartbeat, same ethic as Every Light: one anonymous
 * beat per browser session for the open (plays beat beside each
 * film), counted by place only — country, and state where the
 * edge gives it — as aggregate totals. No identity, no cookies,
 * no fingerprint, no account; the IP is never read or stored.
 * The number rests small in the footer, testimony not a boast
 * (Philippians 2:3): opens and plays since counting began, never
 * a claim of unique people, which no honest anonymous count can
 * make.
 */
export default function TvAnonymousCount() {
  const [count, setCount] = useState<{ opens: number; plays: number } | null>(
    null
  );
  useEffect(() => {
    beatTvOpen();
    let live = true;
    // A breath later, so this visit's own beat has landed and the
    // quiet number includes the family reading it.
    const t = setTimeout(() => {
      void fetch("/api/heartbeat", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!live || !d?.totals) return;
          setCount({
            opens: Number(d.totals.tvOpens ?? 0),
            plays: Number(d.totals.tvPlays ?? 0),
          });
        })
        .catch(() => {
          /* the count rests unseen rather than wrong */
        });
    }, 1200);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, []);
  if (!count) return null;
  return (
    <p data-tv-anonymous-count="true" className="pt-3 text-sm text-sage-400">
      Jesus TV has been opened {count.opens.toLocaleString()}{" "}
      {count.opens === 1 ? "time" : "times"} and its films played{" "}
      {count.plays.toLocaleString()} {count.plays === 1 ? "time" : "times"}{" "}
      since December 28, 2026 — counted anonymously by place only, never
      tracking anyone. Every light is a family He reached.
    </p>
  );
}
