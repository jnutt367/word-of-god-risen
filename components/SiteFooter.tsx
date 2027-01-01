import Link from "next/link";
import CarvedDivider from "@/components/CarvedDivider";

export default function SiteFooter() {
  return (
    <footer className="border-t border-gold-500/15 bg-vineyard-900/60">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <CarvedDivider className="mb-6" />
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="font-display text-xl text-cream-100">
            &ldquo;Thy word is a lamp unto my feet, and a light unto my
            path.&rdquo;
          </p>
          <p className="text-sm text-sage-400">Psalm 119:105</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm">
            <Link href="/" className="inline-block py-2 text-sage-300 hover:text-gold-300">
              Home
            </Link>
            <Link href="/tv" className="inline-block py-2 text-sage-300 hover:text-gold-300">
              Jesus TV
            </Link>
            <Link href="/search" className="inline-block py-2 text-sage-300 hover:text-gold-300">
              Search
            </Link>
            <Link href="/about" className="inline-block py-2 text-sage-300 hover:text-gold-300">
              About
            </Link>
            <Link href="/devotionals" className="inline-block py-2 text-sage-300 hover:text-gold-300">
              Devotionals
            </Link>
            <Link href="/pilgrims-road" className="inline-block py-2 text-sage-300 hover:text-gold-300">
              The Pilgrim&rsquo;s Road
            </Link>
            <Link href="/every-light" className="inline-block py-2 text-sage-300 hover:text-gold-300">
              Every Light
            </Link>
            <Link
              href="/accessibility"
              className="inline-block py-2 text-sage-300 hover:text-gold-300"
            >
              Accessibility
            </Link>
            <a
              href="https://www.youtube.com/@TruVINE365"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block py-2 text-sage-300 hover:text-gold-300"
            >
              TruVINE on YouTube
            </a>
            <a
              href="mailto:jnutt367@gmail.com"
              className="inline-block py-2 text-sage-300 hover:text-gold-300"
            >
              jnutt367@gmail.com
            </a>
          </div>
          <p className="mt-4 text-xs text-sage-500">
            A not-for-profit passion project by Jason Nutt · Scripture text
            (WEB &amp; KJV, public domain) for reading &amp; study · Videos by
            TruVINE · select overviews by{" "}
            <a
              href="https://bibleproject.com"
              className="underline hover:text-gold-300"
            >
              BibleProject
            </a>{" "}
            · Cross-references via{" "}
            <a
              href="https://www.openbible.info"
              className="underline hover:text-gold-300"
            >
              openbible.info
            </a>{" "}
            (CC-BY)
          </p>
          <p className="mt-3 text-xs text-sage-500">
            We&rsquo;re not affiliated with anybody or anything — just
            God&rsquo;s Word.
          </p>
          <p className="mt-3 text-xs text-sage-500">
            Every door on the farm, on one ring.{" "}
            <a
              href="https://jnutt367.github.io/truvine/links/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold-400 underline hover:text-gold-300"
            >
              The Key Ring
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
