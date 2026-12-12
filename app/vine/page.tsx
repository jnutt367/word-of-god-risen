import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "The True Vine",
  description:
    "“I am the true vine, and my Father is the farmer.” — John 15:1. Word of God Risen by TruVINE: the whole Bible, free, read out loud.",
  alternates: { canonical: "/vine" },
};

/**
 * /vine — the app's front door (Jason, Dec 12, 2026).
 *
 * This is where the branded QR code lands: a phone-first page carrying
 * the real TruVINE emblem and the True Vine scripture (John 15:1 and
 * 15:5, WEB, verbatim from the app's own John data), with one big door
 * into the app. Evergreen brand dressing — deep vine green and gold,
 * no seasonal dressing, so the page outlives any season.
 */
export default function VinePage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center px-5 py-12 text-center sm:py-16">
      {/* The real emblem, whole and margined, at the top. */}
      <Image
        src="/images/truvine-emblem-cleaned-transparent.png"
        alt="TruVINE emblem"
        width={1904}
        height={1344}
        priority
        className="h-auto w-40 sm:w-48"
      />

      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.22em] text-gold-400">
        TruVINE
      </p>
      <h1 className="mt-2 font-display text-4xl text-cream-50 sm:text-5xl">
        Word of God Risen
      </h1>

      {/* The True Vine scripture — the heart of the page.
          John 15:1 and 15:5, WEB, verbatim from data/chapters/john_data.json. */}
      <div className="mt-10 space-y-8 font-scripture text-xl leading-relaxed text-cream-100 sm:text-2xl">
        <figure>
          <blockquote>
            &ldquo;I am the true vine, and my Father is the farmer.&rdquo;
          </blockquote>
          <figcaption className="mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold-400">
            John 15:1
          </figcaption>
        </figure>
        <figure>
          <blockquote>
            I am the vine. You are the branches. He who remains in me, and I
            in him, the same bears much fruit, for apart from me you can do
            nothing.
          </blockquote>
          <figcaption className="mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold-400">
            John 15:5
          </figcaption>
        </figure>
      </div>

      {/* One clear door into the app. */}
      <Link
        href="/"
        className="mt-12 inline-block w-full max-w-md rounded-full bg-gold-500 px-8 py-4 text-lg font-bold text-vineyard-950 shadow-lg transition hover:bg-gold-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400 sm:text-xl"
      >
        Open the Word — free, read out loud
      </Link>
      <p className="mt-4 text-sm text-cream-200/80">
        No account. No password. Just the Word — every chapter, read aloud by
        Grandpa Teddy.
      </p>
    </div>
  );
}
