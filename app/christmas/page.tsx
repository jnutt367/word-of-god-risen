import type { Metadata } from "next";
import Link from "next/link";
import ChristmasBanner from "@/components/ChristmasBanner";
import ChristmasSection from "@/components/ChristmasSection";
import PromiseFeature from "@/components/PromiseFeature";

export const metadata: Metadata = {
  title: "Christmas at the Farm — TruVINE",
  description:
    "The Christmas films and chapters, resting on their own shelf all year: Isaiah 9, Luke 1 and 2, Matthew 2, and John 1, free for every family.",
  alternates: { canonical: "/christmas" },
};

/**
 * Christmas at the Farm's own shelf (Jason, Dec 28, 2026):
 * nothing deleted, nothing unlisted — the season's banner,
 * featured Promise film, and full Christmas section rest here
 * findable all year while the app front turns to All Things
 * New for the New Year.
 */
export default function ChristmasPage() {
  return (
    <main>
      <ChristmasBanner />
      <section
        aria-label="The Promise — the featured Christmas film"
        className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 sm:pt-12"
      >
        <PromiseFeature />
      </section>
      <ChristmasSection />
      <p className="mx-auto max-w-4xl px-4 pb-12 pt-10 text-center sm:px-6">
        <Link
          href="/"
          className="inline-block rounded-full border border-cream-100/25 px-4 py-2.5 text-sm font-semibold text-cream-100 transition-colors hover:border-gold-400 hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
        >
          ← Back to All Things New
        </Link>
      </p>
    </main>
  );
}
