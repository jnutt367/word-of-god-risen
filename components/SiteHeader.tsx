"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import ShareAppButton from "@/components/ShareAppButton";
import { useVideoChoice, VideoChoiceModal } from "@/components/VideoChoice";

const NAV_SECTIONS = [
  {
    heading: "Scripture",
    items: [
      { href: "/#old-testament", label: "Old Testament" },
      { href: "/#new-testament", label: "New Testament" },
      { href: "/#more", label: "Lost Books" },
    ],
  },
  {
    heading: "Watch & Listen",
    items: [
      { href: "/parables", label: "Parables" },
      { href: "/shorts", label: "Shorts" },
      { href: "/tv", label: "TV Hub" },
    ],
  },
  {
    heading: "More",
    items: [
      { href: "/", label: "Home" },
      { href: "/characters", label: "Characters" },
      { href: "/every-light", label: "Every Light" },
      { href: "/plans", label: "Plans" },
      { href: "/search", label: "Search" },
      { href: "/about", label: "About" },
    ],
  },
];

// "Support" — the Give door's menu home (Jason, Dec 3, 2026).
// After the Give link left the top bar (Dec 2: in the bar it
// looked like the first priority, and the Word leads), Jason gave
// it a quiet category of its own in the pull-out menu. It stands
// apart from NAV_SECTIONS on purpose: the desktop bar's flat nav
// is derived from those sections, and the Give door must not ride
// back into the top bar with them. Same destination as the
// home-page "Partner with us" card (components/GiveCard.tsx).
// Its place in the panel: directly under Watch & Listen since
// Dec 7, 2026 (Jason's word) — see the panel grid below.
const SUPPORT_SECTION = {
  heading: "Support",
  items: [{ href: "https://cash.app/$TRUVINE365", label: "Give" }],
};

// Flat list for desktop nav. "Home" is not in it: on the desktop
// bar the emblem + title at the left IS the home door, and the
// duplicate link's width is part of what starved that title (see
// the header-row note below). The mobile panel keeps its own Home
// door from NAV_SECTIONS, untouched.
const NAV = NAV_SECTIONS.flatMap((s) => s.items).filter(
  (item) => item.label !== "Home"
);

// "More from the farm" (born "Visit the Farm"; renamed Nov 11, 2026 in
// the name-tag audit — a first-timer couldn't tell "Visit the Farm" was
// a menu of doors) — the TruVINE doors beyond this app, grouped the way
// Teddy walks the farm: watch a film, then sit on the porch.
// They open in a new tab — except the Mark film, which asks first
// (watch here, or YouTube) like every video door in the app.
const FARM_SECTIONS = [
  {
    heading: "Watch",
    items: [
      {
        href: "https://www.youtube.com/watch?v=z9pwCVw7Rf0",
        label: "The Gospel of Mark — the film",
        videoId: "z9pwCVw7Rf0",
      },
      {
        href: "https://jnutt367.github.io/truvine/come-and-hear/",
        label: "Come and Hear — our story",
      },
      {
        href: "https://www.youtube.com/@TruVINE365",
        label: "All our videos",
        hint: "(opens YouTube)",
      },
    ],
  },
  {
    heading: "The Porch",
    items: [
      {
        href: "https://jnutt367.github.io/truvine/family-wall/",
        label: "The Family Wall",
      },
      {
        href: "https://jnutt367.github.io/truvine/field-report/",
        label: "The Field Report",
      },
      {
        href: "https://jnutt367.github.io/truvine/links/",
        label: "The Key Ring — every door",
      },
    ],
  },
];

type FarmItem = (typeof FARM_SECTIONS)[number]["items"][number];

// Mobile farm order: Watch first, then The Porch — the sections'
// natural order. (From Oct 21, 2026 the order was shuffled so the
// "More from the Farm" section, which carried the Give door, rode
// top-right and never sat at the bottom of the panel where the
// floating Listen bar lives. The Store item left this menu
// Oct 30, 2026, on Jason's ruling — John 2:16, in his words: "I
// don't want to make my Father's house a marketplace." And on
// Dec 2, 2026 the Give door MOVED out of this menu altogether to
// a quiet card under the Earth map on the home page, where it can
// be seen a little better. It stood briefly in the header bar
// itself that same day, but Jason took the top one off — in the
// top bar it looked like the first priority, and the Word leads;
// giving stays a quiet door on the home page (components/
// GiveCard.tsx). What remains here is Watch and The Porch, in
// their own order. On Dec 3, 2026 Jason also gave the Give door
// a home in the pull-out panel above, under its own "Support"
// category — see SUPPORT_SECTION.)
const MOBILE_FARM_SECTIONS = [FARM_SECTIONS[0], FARM_SECTIONS[1]];

/**
 * The Mark film door asks first (VideoChoice) instead of opening
 * YouTube on tap: watch here in the app, or go to YouTube by choice.
 * The farm menu stays open behind the dialog, so closing it lands the
 * reader right back on this door.
 */
function FarmVideoItem({ item }: { item: FarmItem }) {
  const choice = useVideoChoice();
  if (!item.videoId) return null;

  return (
    <>
      <button
        type="button"
        onClick={choice.openChoice}
        aria-haspopup="dialog"
        className="flex min-h-[52px] w-full flex-col justify-center rounded-lg px-3 py-3 text-left transition-colors hover:bg-vineyard-800"
      >
        <span className="block text-lg font-medium leading-snug text-cream-100">
          {item.label}
        </span>
      </button>
      {choice.open && (
        <VideoChoiceModal
          onClose={choice.closeChoice}
          videoId={item.videoId}
          title={item.label}
          youtubeUrl={item.href}
        />
      )}
    </>
  );
}

function FarmLink({
  item,
  onNavigate,
}: {
  item: FarmItem;
  onNavigate: () => void;
}) {
  if (item.videoId) return <FarmVideoItem item={item} />;
  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onNavigate}
      aria-label={`${item.label} (opens in a new tab)`}
      className="flex min-h-[52px] flex-col justify-center rounded-lg px-3 py-3 transition-colors hover:bg-vineyard-800"
    >
      <span className="block text-lg font-medium leading-snug text-cream-100">
        {item.label}
      </span>
      {item.hint && (
        <span aria-hidden="true" className="mt-0.5 block text-sm text-sage-300">
          {item.hint}
        </span>
      )}
    </a>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [farmOpen, setFarmOpen] = useState(false);
  const farmRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // The emblem + title are the home door — and, on the homepage
  // itself, the way back to the top. (Jason, Nov 11, 2026: deep in
  // the books list he tapped the title and nothing happened — a Link
  // to the page you are already on goes nowhere and does not scroll.
  // So on "/" the tap is handled here: clear any hash a shared link
  // arrived with, so a later refresh does not jump back down the
  // page, then glide to the very top — instantly when the reader
  // prefers reduced motion. From every other page the Link simply
  // navigates home, landing at its top as a fresh page does.)
  // Distinctive marker for verifying the shipped bundle: header-home-top.
  const goHome = (e: React.MouseEvent) => {
    setOpen(false);
    if (pathname !== "/") return;
    e.preventDefault();
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname);
    }
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setFarmOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The farm panel closes when a tap lands anywhere outside it.
  useEffect(() => {
    if (!farmOpen) return;
    const onDown = (e: MouseEvent) => {
      if (farmRef.current && !farmRef.current.contains(e.target as Node)) {
        setFarmOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [farmOpen]);

  // Jesus TV is its own room with its own header (Jason, Jan 1,
  // 2027): one name at the top — Jesus TV — not the app header
  // stacked over it. The back-to-app door lives on the TV page.
  if (pathname === "/tv") return null;

  return (
    <header
      data-header-enter
      className="sticky top-0 z-[60] border-b border-gold-500/15 bg-vineyard-950/90 backdrop-blur"
    >
      {/* Header row width + the desktop breakpoint (Nov 27, 2026):
          the stocked desktop nav — ten doors, the farm menu, and
          Share — has a min-content as wide as this row itself, so
          at every width from lg up the flex-1 title link was
          crushed to 0px: no emblem, no wordmark, no home door on
          wider screens (measured live: home link width 0 at both
          1280 and 1920, while the phone bar was healthy). The row
          is wider now (88rem), the desktop cluster rides at xl
          instead of lg, and its links carry slimmer padding — at
          xl the title stands full-size beside every door, and
          below xl the bar is the phone bar (title, Share, Menu),
          where the title has always had room. */}
      <div className="mx-auto flex h-16 max-w-[88rem] items-center justify-between px-2.5 sm:px-4">
        {/* Header hierarchy (Jason, Nov 11, 2026): the title is
            primary — it claims the row's free space first (flex-1)
            and is the last element to give up room; Share stands
            second and compresses first; the hamburger is utility. */}
        <Link
          href="/"
          className="flex h-full min-w-0 flex-1 items-center gap-1.5 sm:gap-2"
          aria-label="Word of God Risen — home"
          onClick={goHome}
        >
          <Image
            src="/images/truvine-emblem.png"
            alt=""
            width={36}
            height={36}
            className="h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9"
          />
          <span className="wordmark whitespace-nowrap text-[15px] min-[400px]:text-base sm:text-xl">
            Word of God Risen
          </span>
        </Link>

        {/* Desktop: the Bible's own nav stays first and primary, then
            one door out to the rest of the farm. */}
        <div className="hidden items-center gap-1 xl:flex">
          <nav aria-label="Main">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="block rounded-lg px-1.5 py-3 text-[13px] font-medium text-sage-300 transition-colors hover:bg-vineyard-800 hover:text-gold-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div ref={farmRef} className="relative">
            <button
              type="button"
              aria-expanded={farmOpen}
              aria-haspopup="true"
              aria-controls="farm-menu"
              onClick={() => setFarmOpen((v) => !v)}
              className="flex min-h-[48px] items-center gap-1.5 rounded-lg px-2 py-3 text-sm font-semibold text-gold-300 transition-colors hover:bg-vineyard-800 hover:text-gold-400"
            >
              More from the farm
              <span aria-hidden="true" className="text-xs">
                {farmOpen ? "▴" : "▾"}
              </span>
            </button>
            {farmOpen && (
              <div
                id="farm-menu"
                aria-label="More from the farm"
                className="absolute right-0 top-full z-50 mt-2 w-[30rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-gold-500/25 bg-vineyard-950 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
              >
                <div className="grid grid-cols-2 gap-6">
                  {FARM_SECTIONS.map((section) => (
                    <div
                      key={section.heading}
                      role="group"
                      aria-labelledby={`farm-desktop-${section.heading.replace(/\s+/g, "-").toLowerCase()}`}
                    >
                      <p
                        id={`farm-desktop-${section.heading.replace(/\s+/g, "-").toLowerCase()}`}
                        className="px-3 pb-1 text-sm font-semibold tracking-[0.06em] text-gold-400"
                      >
                        {section.heading}
                      </p>
                      <ul className="space-y-1">
                        {section.items.map((item) => (
                          <li key={item.label}>
                            <FarmLink
                              item={item}
                              onNavigate={() => setFarmOpen(false)}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Share this app — in the header so the door to hand the
              app to a friend is one tap away on every page, the way
              it is when the app is opened beside somebody. */}
          <ShareAppButton />
        </div>

        {/* Mobile share — the same door, sized for the phone bar */}
        <div className="ml-auto xl:hidden">
          <ShareAppButton compact />
        </div>

        {/* Mobile hamburger — it wears its name now (Jason,
            Nov 11, 2026, the name-tag audit): on a phone this is
            the ONLY door to the full navigation, and three bare
            lines said nothing to a first-timer's eyes. The word
            "Menu" stands beside the lines, quiet in sage — the
            title still leads this row; the tag only serves it. */}
        <button
          type="button"
          className="flex min-h-[48px] shrink-0 items-center gap-1 rounded-lg px-2 py-3 text-cream-100 hover:bg-vineyard-800 sm:gap-1.5 sm:px-3 xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
          <span className="text-sm font-medium text-sage-200">Menu</span>
        </button>
      </div>

      {/* Mobile nav panel — sections stay grouped as blocks and flow
          into 2 columns on phones (3 on wider small screens) so the
          growing list of doors fits; the panel scrolls internally
          rather than ever clipping a door out of reach. */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-gold-500/15 bg-vineyard-950/95 px-4 pb-32 pt-2 backdrop-blur xl:hidden"
        >
          <div className="flex items-center gap-2.5 px-3 pb-2 pt-1">
            <Image
              src="/images/truvine-emblem.png"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 shrink-0 object-contain"
            />
            <span className="wordmark text-base">Word of God Risen</span>
          </div>
          <div className="grid grid-flow-dense grid-cols-2 gap-x-8 md:grid-cols-3">
            {NAV_SECTIONS.flatMap((section) => {
              const block = (
                <div key={section.heading} className="mt-3 first:mt-1">
                  <p className="px-3 pb-1 text-sm font-semibold tracking-[0.06em] text-gold-400/80">
                    {section.heading}
                  </p>
                  <ul className="space-y-1">
                    {section.items.map((item) => (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="flex min-h-[48px] items-center rounded-lg px-3 py-3 text-lg font-medium text-cream-100 transition-colors hover:bg-vineyard-800 hover:text-gold-300"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
              if (section.heading !== "Watch & Listen") return [block];
              // Support — the Give door, in its own quiet category
              // directly under Watch & Listen (Jason, Dec 7, 2026:
              // "right up underneath Parables," not at the bottom of
              // the menu where it sat below "More"). col-start-2
              // pins it under Parables/Shorts in both the 2- and
              // 3-column flows; the grid's dense flow lets "More"
              // backfill the cell beside it. An outbound link like
              // the farm doors below, styled like its sibling items
              // here — no emphasis, no badge.
              return [
                block,
                <div key={SUPPORT_SECTION.heading} className="col-start-2 mt-3">
                  <p className="px-3 pb-1 text-sm font-semibold tracking-[0.06em] text-gold-400/80">
                    {SUPPORT_SECTION.heading}
                  </p>
                  <ul className="space-y-1">
                    {SUPPORT_SECTION.items.map((item) => (
                      <li key={item.label}>
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setOpen(false)}
                          aria-label={`${item.label} (opens in a new tab)`}
                          className="flex min-h-[48px] items-center rounded-lg px-3 py-3 text-lg font-medium text-cream-100 transition-colors hover:bg-vineyard-800 hover:text-gold-300"
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>,
              ];
            })}
          </div>

          {/* More from the farm — every other TruVINE door, below
              the Bible's own pages so the app's nav stays primary.
              (The heading wears the desktop door's new name too —
              one family of doors, one name, Nov 11, 2026.) */}
          <div className="mt-5 border-t border-gold-500/15 pt-4">
            <p className="px-3 pb-1 font-display text-lg text-gold-300">
              More from the farm
            </p>
            <div className="grid grid-cols-2 gap-x-8 md:grid-cols-3">
              {MOBILE_FARM_SECTIONS.map((section) => (
                <div
                  key={section.heading}
                  role="group"
                  aria-labelledby={`farm-mobile-${section.heading.replace(/\s+/g, "-").toLowerCase()}`}
                  className="mt-3"
                >
                  <p
                    id={`farm-mobile-${section.heading.replace(/\s+/g, "-").toLowerCase()}`}
                    className="px-3 pb-1 text-sm font-semibold tracking-[0.06em] text-gold-400/80"
                  >
                    {section.heading}
                  </p>
                  <ul className="space-y-1">
                    {section.items.map((item) => (
                      <li key={item.label}>
                        <FarmLink item={item} onNavigate={() => setOpen(false)} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
