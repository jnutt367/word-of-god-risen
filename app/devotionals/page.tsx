import type { Metadata } from "next";
import Link from "next/link";
import CarvedDivider from "@/components/CarvedDivider";

export const metadata: Metadata = {
  title: "Devotionals",
  description:
    "TruVINE devotionals — a verse, a reflection, and a prayer for the season you're walking through. Share your faith, one wilderness at a time.",
  alternates: { canonical: "/devotionals" },
};

interface Devotional {
  /** Route-safe id, also the anchor for this entry on the page. */
  id: string;
  title: string;
  /** Display date, e.g. "November 29, 2026". */
  date: string;
  /** The series line, e.g. "Share Your Faith — a TruVINE devotional". */
  series: string;
  verses: { text: string; ref: string }[];
  reflection: string[];
  encourage: string;
  prayer: string;
  signature: string;
}

// Devotionals, newest first. Add new entries at the top.
const DEVOTIONALS: Devotional[] = [
  {
    id: "a-way-in-the-wilderness",
    title: "A Way in the Wilderness",
    date: "November 29, 2026",
    series: "Share Your Faith — a TruVINE devotional",
    verses: [
      {
        text: "The glory of the LORD will be revealed, and all people will see it together.",
        ref: "Isaiah 40:5",
      },
      {
        text: "Behold, I am doing a new thing; now it springs forth, do you not perceive it? I will make a way in the wilderness and rivers in the desert.",
        ref: "Isaiah 43:19",
      },
      {
        text: "Therefore, behold, I will allure her, and bring her into the wilderness, and speak tenderly to her.",
        ref: "Hosea 2:14",
      },
    ],
    reflection: [
      "Everybody pictures the wilderness as punishment. But look at how God talks about it. He doesn't just leave people there — He leads them there, and then He speaks tenderly to them there. Israel's wilderness had manna every morning. Elijah's wilderness had a brook and bread from ravens. Even Jesus was led by the Spirit into the wilderness — and came out in power.",
      "So if somebody you love is in a wilderness season right now — the money's thin, the diagnosis is fresh, the marriage is quiet, they're just tired in their soul — they are not abandoned. They may be closer to hearing God's tender voice than they've ever been. The wilderness isn't where God gives up on people. It's where He gets them alone enough to talk. And Isaiah promises how every wilderness story ends: the glory of the LORD will be revealed — and all people will see it together. Nobody walks through it unseen.",
    ],
    encourage:
      "Don't show up with a wrench. A person in the wilderness usually doesn't need fixing first — they need somebody willing to sit down in the sand with them and meet them where they're feeling. Send the text. Make the call. Bring the meal. Pray out loud over them, even if it's short. And remind them of the one thing the wilderness always proves: God feeds His people in places where nothing grows.",
    prayer:
      "Father, thank You that You make a way in the wilderness and rivers in the desert. For the one on my heart today — speak tenderly to them, feed them in the place where nothing grows, and let them know they are not forgotten. Give me the grace to sit with them the way You sit with us. In Jesus' name, amen.",
    signature: "— Jason & the TruVINE family",
  },
];

export default function DevotionalsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
        Devotionals
      </p>
      <h1 className="mt-2 font-display text-3xl text-cream-50 sm:text-4xl">
        A word for the season
      </h1>

      <div className="mt-6 space-y-4 font-scripture text-lg leading-relaxed text-cream-100/90">
        <p>
          Short readings from the TruVINE family — a verse to stand on, a few
          honest words about it, and a prayer to carry into the day.
        </p>
      </div>

      {DEVOTIONALS.map((devotional) => (
        <article key={devotional.id} id={devotional.id} className="mt-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
            {devotional.date}
          </p>
          <h2 className="mt-2 font-display text-3xl text-cream-50">
            {devotional.title}
          </h2>
          <p className="mt-2 text-base italic text-sage-400">
            {devotional.series}
          </p>

          <h3 className="mt-10 font-display text-xl text-cream-100">
            The Word
          </h3>
          <div className="mt-4 space-y-6 rounded-2xl border border-gold-500/15 bg-vineyard-900 p-6">
            {devotional.verses.map((verse) => (
              <blockquote key={verse.ref}>
                <p className="font-scripture text-lg leading-relaxed text-cream-100/90">
                  &ldquo;{verse.text}&rdquo;
                </p>
                <cite className="mt-2 block text-sm font-semibold not-italic text-gold-300">
                  — {verse.ref}
                </cite>
              </blockquote>
            ))}
          </div>

          <h3 className="mt-10 font-display text-xl text-cream-100">
            The Reflection
          </h3>
          <div className="mt-4 space-y-4 font-scripture text-lg leading-relaxed text-cream-100/90">
            {devotional.reflection.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <h3 className="mt-10 font-display text-xl text-cream-100">
            How You Encourage Them Today
          </h3>
          <div className="mt-4 space-y-4 font-scripture text-lg leading-relaxed text-cream-100/90">
            <p>{devotional.encourage}</p>
          </div>

          <h3 className="mt-10 font-display text-xl text-cream-100">
            The Prayer
          </h3>
          <div className="mt-4 rounded-2xl border border-gold-500/15 bg-vineyard-900 p-6">
            <p className="font-scripture text-lg leading-relaxed text-cream-100/90">
              {devotional.prayer}
            </p>
            <p className="mt-4 text-base text-sage-400">
              {devotional.signature}
            </p>
          </div>
        </article>
      ))}

      <CarvedDivider className="my-10" />

      <div className="mt-8">
        <Link href="/" className="text-sm text-sage-300 hover:text-gold-300">
          ← Back to the reader
        </Link>
      </div>
    </div>
  );
}
