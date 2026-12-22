"use client";

/**
 * Every Light That Ever Lit — the explorer (Dec 21, 2026).
 *
 * The disc, the hearts, and the written lists, with one calm
 * story panel: tap a light — on the Earth or in the list — and
 * its story opens: name, first-lit date, counts, and the prayer
 * prayed for it (data/every-light-prayers.json, provenance
 * honest). Embers carry no prayer yet; the panel says their
 * prayer waits until a chapter opens there (Jason's Oct 27,
 * 2026 ruling). The newest light stands in the panel when the
 * page opens — honored first, by name and date.
 *
 * Calm by design (the house design law): one panel, no motion
 * beyond a gentle highlight, every heart a real button with a
 * name, the lists the same doors in words for anyone the disc
 * doesn't serve. Alt text on the disc itself; the full list
 * below it is the same truth in text.
 */
import { useMemo, useState } from "react";
import {
  fmtLightDate,
  type EveryLightData,
  type EveryLightPlace,
} from "@/lib/every-light-shared";

const num = (n: number) => n.toLocaleString("en-US");

function heartSize(place: EveryLightPlace): number {
  if (place.tier === "ember") return 11;
  return 13 + 11 * Math.min(1, Math.log10(place.chapters + 1) / 3.7);
}

function countsLine(place: EveryLightPlace): string {
  const parts: string[] = [];
  if (place.bibles > 0)
    parts.push("a whole Bible finished here — the Crown of Light");
  if (place.read > 0)
    parts.push(`${num(place.read)} chapter${place.read !== 1 ? "s" : ""} read`);
  if (place.heard > 0) parts.push(`${num(place.heard)} heard`);
  if (place.books > 0)
    parts.push(`${place.books} book${place.books !== 1 ? "s" : ""} finished`);
  if (place.chapters === 0) {
    if (place.opens > 0)
      parts.push(
        `the app opened here ${place.opens} time${place.opens !== 1 ? "s" : ""} — an ember, still knocking`
      );
    else if (place.watches > 0) parts.push("a film watched here");
  }
  return parts.join(" · ");
}

function provenanceLine(place: EveryLightPlace): string | null {
  switch (place.provenance) {
    case "posted":
      return "Prayed on the TruVINE Community tab the day it lit.";
    case "combined":
      return "Named in the family's combined prayer, December 1, 2026.";
    case "presented":
      return "The prayer prepared the day it lit.";
    case "written":
      return "In the words the family prays for every new light.";
    default:
      return null;
  }
}

function HeartMark({ place }: { place: EveryLightPlace }) {
  const size = heartSize(place);
  const color = place.tier === "ember" ? "#ffab4a" : "#ffd97a";
  return (
    <span
      aria-hidden="true"
      className="relative block"
      style={{ width: size * 1.9, height: size * 1.9 }}
    >
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: color,
          opacity: place.tier === "ember" ? 0.14 : 0.18,
        }}
      />
      {place.tier === "crown" && (
        <>
          <span
            className="absolute rounded-full border-2"
            style={{
              inset: -size * 0.35,
              borderColor: "rgba(253,243,208,0.85)",
            }}
          />
          <svg
            viewBox="0 0 24 24"
            className="absolute left-1/2"
            style={{
              width: size * 1.15,
              height: size * 1.15,
              top: -size * 1.05,
              transform: "translateX(-50%)",
              fill: "#fdf3d0",
              stroke: "#a97e1f",
              strokeWidth: 0.8,
            }}
          >
            <path d="M2.5 18.5 1 6l6.2 4.4L12 3l4.8 7.4L23 6l-1.5 12.5z" />
          </svg>
        </>
      )}
      <svg
        viewBox="0 0 24 24"
        className="absolute left-1/2 top-1/2"
        style={{
          width: size,
          height: size,
          transform: "translate(-50%, -50%)",
          fill: color,
          stroke: "#7a4d12",
          strokeWidth: 0.7,
        }}
      >
        <path d="M12 21s-8.2-5.6-8.2-11.2A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.2 3.2C20.2 15.4 12 21 12 21z" />
      </svg>
    </span>
  );
}

export default function EveryLightExplorer({
  data,
}: {
  data: EveryLightData;
}) {
  const [selectedCode, setSelectedCode] = useState<string | null>(
    data.newest?.code ?? null
  );
  const selected = useMemo(
    () => data.places.find((p) => p.code === selectedCode) ?? data.newest,
    [data, selectedCode]
  );

  const select = (code: string) => setSelectedCode(code);

  const placeRow = (place: EveryLightPlace) => {
    const isSelected = selected?.code === place.code;
    return (
      <li key={place.code}>
        <button
          type="button"
          onClick={() => select(place.code)}
          aria-pressed={isSelected}
          className={`block w-full rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 ${
            isSelected
              ? "bg-gold-500/15 ring-1 ring-gold-500/40"
              : "hover:bg-cream-100/5"
          }`}
        >
          <span className="font-semibold text-cream-50">{place.name}</span>
          <span className="text-cream-100/85"> — {countsLine(place)}</span>{" "}
          <span className="whitespace-nowrap text-sm text-sage-300">
            · first lit {fmtLightDate(place.firstLit)}
          </span>
        </button>
      </li>
    );
  };

  return (
    <div>
      {/* The disc */}
      <div className="relative mt-6 overflow-hidden rounded-3xl border border-[#7fb6dd]/35 bg-[#062238] shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
        <svg
          viewBox="0 0 1000 1000"
          role="img"
          aria-label="A map of the Earth drawn as a disc around the North Pole. Every place where the Word of God Risen app has ever been opened is lit: gold where chapters were read or heard, a soft ember where the app was only opened, and the Crown of Light where a whole Bible was finished. Every place is also written out in the lists below, and each one opens its story and its prayer."
          className="block h-auto w-full"
        >
          <defs>
            <radialGradient id="every-light-sea" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2a7ab0" />
              <stop offset="55%" stopColor="#17517e" />
              <stop offset="100%" stopColor="#0b2836" />
            </radialGradient>
          </defs>
          <circle cx="500" cy="500" r="497" fill="url(#every-light-sea)" />
          <circle
            cx="500"
            cy="500"
            r="497"
            fill="none"
            stroke="#7fb6dd"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <path d={data.landPath} fill="#1e4d2e" fillRule="evenodd" />
          {data.places.map(
            (place) =>
              place.path && (
                <path
                  key={place.code}
                  d={place.path}
                  fill={place.fill}
                  fillOpacity={place.fillOpacity}
                  fillRule="evenodd"
                />
              )
          )}
        </svg>
        {/* The hearts — real buttons over the disc. The United
            States heart rides on its states, as on the beloved
            page; its story still opens from the list. */}
        {data.places.map((place) => {
          if (place.code === "US" || place.cx === null || place.cy === null)
            return null;
          const isSelected = selected?.code === place.code;
          return (
            <button
              key={place.code}
              type="button"
              onClick={() => select(place.code)}
              aria-pressed={isSelected}
              aria-label={`${place.name} — ${countsLine(place)}. First lit ${fmtLightDate(place.firstLit)}. Open its story and prayer.`}
              className="absolute flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
              style={{
                left: `${place.cx / 10}%`,
                top: `${place.cy / 10}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              <span
                className={
                  isSelected
                    ? "rounded-full ring-2 ring-cream-50/90 ring-offset-2 ring-offset-transparent"
                    : undefined
                }
              >
                <HeartMark place={place} />
              </span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 space-y-1.5 text-sm leading-relaxed text-cream-100/85">
        <p>
          <span
            aria-hidden="true"
            className="mr-2 inline-block h-[11px] w-[11px] rounded-full align-baseline"
            style={{ background: "#ffd97a" }}
          />
          A gold heart — the Word read or heard in that place
        </p>
        <p>
          <span
            aria-hidden="true"
            className="mr-2 inline-block h-[11px] w-[11px] rounded-full align-baseline"
            style={{ background: "#ffab4a" }}
          />
          An ember — the app opened there; the light is still knocking
        </p>
        {/* The Crown speaks at the finest geography that carries
            it — a completion counts for its country and its
            state both, and the state tells the story. */}
        {(data.places.some(
          (p) => p.kind === "subdivision" && p.tier === "crown" && p.bibleOn
        )
          ? data.places.filter(
              (p) =>
                p.kind === "subdivision" && p.tier === "crown" && p.bibleOn
            )
          : data.places.filter((p) => p.tier === "crown" && p.bibleOn)
        ).map((place) => (
            <p key={place.code}>
              <span
                aria-hidden="true"
                className="mr-2 inline-block h-[11px] w-[11px] rounded-full align-baseline"
                style={{ background: "#fdf3d0" }}
              />
              The Crown of Light — a reader in {place.name} finished the
              whole Bible ({fmtLightDate(place.bibleOn!)})
            </p>
          ))}
        <p className="pt-1 text-sage-300">
          Tap any light — on the Earth or in the lists below — to read its
          story and the prayer prayed for it.
        </p>
      </div>

      {/* The story panel — the newest light stands here first */}
      {selected && (
        <section
          aria-live="polite"
          aria-label={`The story of ${selected.name}`}
          className="mt-6 rounded-3xl border border-gold-500/25 bg-vineyard-900/80 p-5 sm:p-6"
        >
          {data.newest && selected.code === data.newest.code && (
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
              The newest light
            </p>
          )}
          <h2 className="mt-1 font-display text-2xl text-cream-50 sm:text-3xl">
            {selected.name}
          </h2>
          <p className="mt-2 text-cream-100/90">
            First lit {fmtLightDate(selected.firstLit)}
            {selected.firstChapter &&
            selected.firstChapter !== selected.firstLit
              ? ` · first chapter opened ${fmtLightDate(selected.firstChapter)}`
              : ""}
            {" — "}
            {countsLine(selected)}
          </p>
          {selected.prayer ? (
            <figure className="mt-4 rounded-2xl border border-gold-500/15 bg-vineyard-950/60 p-4 sm:p-5">
              <figcaption className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
                The prayer for {selected.name}
              </figcaption>
              <blockquote className="mt-2 font-scripture text-lg italic leading-relaxed text-cream-100">
                {selected.prayer}
              </blockquote>
              {provenanceLine(selected) && (
                <p className="mt-3 text-sm text-sage-400">
                  {provenanceLine(selected)}
                </p>
              )}
            </figure>
          ) : (
            <p className="mt-4 rounded-2xl border border-gold-500/15 bg-vineyard-950/60 p-4 font-scripture text-lg italic leading-relaxed text-cream-100/90 sm:p-5">
              An ember still knocking — the app has been opened here, and
              its prayer waits for the day a chapter opens. When it does,
              this family will pray for {selected.name} by name.
            </p>
          )}
        </section>
      )}

      {/* Milestone moments */}
      {data.milestones.length > 0 && (
        <section aria-label="Milestone moments" className="mt-10">
          <h2 className="font-display text-2xl text-cream-50">
            Milestone moments
          </h2>
          <p className="mt-1 text-sage-300">
            How the lights have come on — every marker drawn from the record
            itself.
          </p>
          <ol className="mt-4 space-y-2">
            {data.milestones.map((moment, i) => (
              <li key={`${moment.label}-${moment.date}-${i}`}>
                <button
                  type="button"
                  disabled={!moment.code}
                  onClick={() => moment.code && select(moment.code)}
                  className="flex w-full items-baseline justify-between gap-4 rounded-xl border border-gold-500/10 bg-vineyard-900/60 px-4 py-3 text-left transition-colors enabled:hover:border-gold-500/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
                >
                  <span>
                    <span className="font-semibold text-gold-300">
                      {moment.label}
                    </span>
                    <span className="text-cream-100/90">
                      {" "}
                      — {moment.detail}
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-sm text-sage-300">
                    {fmtLightDate(moment.date)}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* The written lists — every place, in words */}
      <section aria-label="Every place, written out" className="mt-10">
        <h2 className="font-display text-2xl text-cream-50">
          Around the World — {data.countryCount} Countries
        </h2>
        <ul className="mt-3 divide-y divide-cream-100/10">
          {data.countries.map(placeRow)}
        </ul>
        <h2 className="mt-10 font-display text-2xl text-cream-50">
          Across the United States — {data.subdivisions.length} States
          {data.hasDC ? " & Districts" : ""}
        </h2>
        <ul className="mt-3 divide-y divide-cream-100/10">
          {data.subdivisions.map(placeRow)}
        </ul>
      </section>
    </div>
  );
}
