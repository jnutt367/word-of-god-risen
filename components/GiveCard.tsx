/**
 * Partner with us — the Give door's home-page rest, directly under
 * the Earth map (Jason, Dec 2, 2026 — "both spots").
 *
 * The Give door lived tucked inside the header's farm menu, where
 * a reader had to go looking for it. Jason moved it to where it
 * can be seen a little better: standing in the header bar itself
 * (see GiveLink in components/SiteHeader.tsx), and here — under
 * the Body Heartbeat, so a reader first sees where the Word has
 * landed, and only then meets the door. Its voice is the About
 * page's "Partner with us" card, word for word in spirit:
 * everything here is free, and it always will be — giving is
 * never expected, only received with thanks.
 *
 * Like the Open Door beside it, this component is deliberately
 * inert: one plain outbound link and nothing more. No accounts,
 * no tracking, no fetch, no client JavaScript — and never the
 * store: no merch stands anywhere near this door (John 2:16).
 */
export default function GiveCard() {
  return (
    <section
      aria-labelledby="give-card-heading"
      className="mx-auto max-w-6xl px-4 pb-4 pt-2 sm:px-6"
    >
      <div className="rounded-2xl border border-gold-500/15 bg-vineyard-900 px-6 py-8 text-center sm:px-10">
        <h2
          id="give-card-heading"
          className="font-display text-xl text-cream-50 sm:text-2xl"
        >
          Partner with us
        </h2>
        <p className="mx-auto mt-3 max-w-xl font-scripture text-lg leading-relaxed text-cream-100/90">
          If this ministry has blessed you and you&rsquo;d like to help it
          keep going, you can{" "}
          <a
            href="https://cash.app/$TRUVINE365"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-300 underline"
          >
            give here
          </a>
          . Everything here is free, and it always will be — giving is
          never expected, only received with thanks.
        </p>
      </div>
    </section>
  );
}
