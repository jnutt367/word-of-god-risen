"use client";

import type { CSSProperties } from "react";

/**
 * THE VINE WREATH (Dec 28, 2026 — Jason: "replace the wreath
 * with something that looks like the Vine on the top as a
 * wreath"). The Christmas pine ring below is retired from
 * this seat; the map now wears a grapevine wreath in the
 * TruVINE realistic illustrated border style (deep-green
 * veined leaves, brown-gold woody stems, curling tendrils,
 * small purple grape clusters, warm gold rim light — no
 * pine, berries, pinecones, or lights), one generation
 * matted to true transparency and radial-warped to the
 * EXACT geometry measured below (1080 frame, inner body
 * r ≈ 390–400, outer fade by r ≈ 528, hard-cleared inside
 * r 378 and outside r 538), so every seat, clearance, and
 * no-land-covered proof in this file stands unchanged.
 * Asset: public/images/map-vine-wreath-ring-2026-12-28.webp;
 * source + previews in ~/workspace/truvine-shorts/brand/
 * vine-wreath-2026-12-28/. Decorative: aria-hidden, alt="",
 * pointer-events-none, still (reduced-motion has nothing
 * to still). The pine history follows for the record and
 * for next Christmas.
 *
 * THE MAP WREATH — THE REAL-PINE WREATH (Dec 15, 2026 —
 * Jason, on the Page profile wreath he had just crowned:
 * "can you make the same style on the Garland on the app
 * that looks amazing on the logo there for the profile";
 * shown the built preview the next morning, he crowned the
 * FULL wreath: "Full wreath — give the map room for it").
 *
 * For the Christmas season the Earth map wears the same
 * photographic wreath that rings the ministry emblem on the
 * Word of God Risen Page: real fir boughs, warm lights, red
 * berries and pinecones, kept whole — berries, lights and
 * cones all present, nothing trimmed. It replaces the drawn
 * garland that first dressed the rim (Dec 10, 2026), whose
 * seeded SVG construction served until the real wreath was
 * crowned. The asset is the ring extracted from the crowned
 * profile photograph (public/images/map-wreath-photo-ring-
 * 2026-12-15.webp, 1080 × 1080, alpha throughout; the photo
 * itself was generated once for the Page, Dec 14 — this
 * component fetches a still, it generates nothing). Since
 * THE CORRECTION (below) the overlay serves that same
 * extraction re-proportioned —
 * map-wreath-photo-ring-wide-2026-12-15.webp — its opening
 * widened so the whole disc face shows inside it. Since
 * THE PADDING (below) the overlay serves a further
 * re-proportioning of the same extraction —
 * map-wreath-photo-ring-padded-2026-12-15.webp — its
 * opening widened a step more and its top and bottom arcs
 * drawn in clear of the sheet's words. Since THE ROUND
 * WREATH (below) the overlay serves a radial-only
 * re-proportioning of the same extraction —
 * map-wreath-photo-ring-round-2026-12-15.webp — round on
 * every ray, its opening sized so the grown disc's rim
 * meets the greenery all the way around.
 *
 * THE MAP UNDERNEATH IS UNTOUCHED. This component is a pure
 * overlay: one absolutely-positioned image over the disc's
 * own box, inside the disc's relative wrapper and BEFORE the
 * zoom controls in DOM order, so the buttons paint above the
 * greenery and stay fully usable; the overlay is
 * pointer-events-none and aria-hidden, and it does not zoom —
 * the wreath dresses the disc's rim on the sheet, not the
 * geography, whose zoom lives inside the disc's own box.
 * Geography, sea, corner angels, swirls, lights, rings —
 * every crowned element — render exactly as before;
 * BodyHeartbeat's only changes are the import, the
 * SEASONAL_MAP_WREATH flag, this overlay's one line, and the
 * disc's seat width (below). January flips the flag and the
 * wreath is gone; the disc's seat width is a layout value
 * that stands on its own either way.
 *
 * THE SEAT, MEASURED (Dec 15, 2026). The ring's hole is
 * centred in its frame to the pixel: from the frame's
 * centre (540, 540) the first greenery stands at r = 287
 * image px in every direction (measured on 12 rays; the
 * solid body runs to r ≈ 470, needle tips and the photo's
 * own dark ground fade out by r ≈ 530). The overlay seats
 * that inner edge exactly on the disc's face edge,
 * r = 497 disc units — the same law the drawn garland kept
 * (its innermost puff measured 497.2): the image is scaled
 * 497 / 287 = 1.7317 disc units per image px, so the frame
 * spans 1870 units over the disc's 1000-unit box (width
 * 187%, left/top −43.5%, centre on centre). Nothing crosses
 * the face edge: no land, no sea, no light, and no marker is
 * covered anywhere — the wreath's whole body rests on the
 * rim and the sheet beyond it, as the crowned preview showed.
 *
 * THE ROOM (Jason's crown: "give the map room for it"). The
 * real wreath is far thicker than the drawn garland (which
 * spanned r 497–548): seated on the face edge, its outermost
 * fade reaches r ≈ 918 disc units, while the sheet's nearest
 * protected ink — the side margins' engraving at r ≈ 587,
 * the cartouche at r ≈ 594 above, the Revelation block at
 * r ≈ 655 below (all measured Dec 10, 2026 on the live
 * sheet, in the old seat's units) — stood far inside that.
 * So the disc itself was given room: its seat on the sheet
 * narrows from w-[67.26%] to w-[42%] (BodyHeartbeat; the
 * seat's centre, top-[57.05%], does not move, and the
 * sheet, angels and swirls are untouched). In that seat
 * one disc unit = 0.665 sheet px, the engraving stands at
 * r ≈ 939 units, and the wreath's outermost fade lands at
 * r ≈ 918 — inside every protected mark, with the dense
 * body (to r ≈ 814 units ≈ 542 sheet px) well clear of the
 * lettering. The angels (r ≈ 1498 units) and swirls are far
 * outside the ring. The map renders smaller on the sheet
 * than it did — that is the room Jason traded for the full
 * wreath, crowned from the preview that showed exactly it.
 *
 * THE BREATHING ROOM (Dec 15, 2026, later — Jason, on the
 * live phone view: the wreath "looks really nice," but the
 * map needs "a little bit more room — just a few pixels
 * really"; widen the ring's inner circle, push the wreath
 * out until it is "almost covering the ice wall," and a
 * slight kiss over the angels' feet is permitted, "but not
 * anything crazy"). The seat widens one step (w-[42%] →
 * w-[43.5%]); this overlay is sized from the disc's box, so
 * the ring rides outward with the disc, its inner edge
 * still seated exactly on the face edge (r = 497 units) —
 * no land, sea, light or marker covered, as ever. In the
 * new seat one disc unit = 0.689 sheet px: the disc gains
 * ≈ 24 sheet px across (≈ 5–6 px on a phone), and the
 * dense body ends at r ≈ 814 units ≈ 561 sheet px — past
 * the ice band (r ≈ 518–552 sheet px, measured on the
 * sheet itself), so the greenery covers the ice wall as he
 * asked, while staying clear of the engraving (≈ 625 sheet
 * px), the Revelation block (≈ 698) and the angels
 * (≈ 997). Only the outermost fade (r ≈ 918 units ≈ 633
 * sheet px), where the photograph has faded to its last
 * sparse tips, reaches the cartouche subtitle's radius
 * band — the step stops at 43.5% for exactly that reason:
 * measured on the sheet, the subtitle's lowest strokes
 * stand at r ≈ 604 sheet px and its main body at
 * r ≈ 612–646, and a wider seat (44% was tried and
 * measured) walks real needle sprays up through the
 * script. At 43.5% the script stands readable and clear,
 * touched at its feet only by wisps. The angels remain far
 * outside the ring; his permission over their feet was not
 * needed.
 *
 * THE SECOND BREATHING ROOM (Dec 15, 2026, later still —
 * Jason, on the first adjustment live: "I think we need
 * to increase that to about 16 pixels"). The total room
 * is now ≈ 16 px at phone width, and it is won by
 * DECOUPLING this ring from the seat: the seat widens to
 * w-[46.3%] (the disc ≈ 172 px across on a 390 px phone —
 * +16 px on the 42% seat's 156.2 px, +10 on the 43.5%
 * seat's 161.8 px), while this overlay no longer scales
 * with the disc. Its frame is sized to hold the ring's
 * footprint on the sheet exactly where the 43.5% build
 * proved it — frame 1288.5 sheet px, dense body to
 * r ≈ 561 sheet px, outermost fade to r ≈ 633 — so every
 * lettering clearance from that build stands unchanged:
 * the cartouche subtitle (lowest strokes r ≈ 604 sheet
 * px) is touched at its feet only by the same sparse
 * wisps Jason has already seen live; the engraving
 * (≈ 625), the Revelation block (≈ 698) and the angels
 * (≈ 997) stand exactly as clear as before. Jason
 * offered to move the "Word of God Risen" text up a tad
 * if the script blocked the growth — it was not needed,
 * and the crowned sheet is untouched. In the disc's own
 * units the ring's scale is now 1756.9 / 1080 = 1.6268
 * units per image px (frame width 175.69% of the box,
 * left/top −37.845%): the greenery's first tint stands
 * at r ≈ 467 units and its solid body begins at
 * r ≈ 504 — just outside the face edge (497) — so the
 * ring's inner fade washes over the disc's outer ocean
 * rim (r 467–497) and nothing else. Measured on
 * lib/world-map.json itself, NO land vertex on the disc
 * stands beyond r = 456.1 units (the far south of South
 * America), so the whole annulus the fade crosses is
 * open sea, and every light sits on land, untouched.
 * The angels'-feet permission was again not needed —
 * the ring's footprint on the sheet never moved.
 *
 * THE CORRECTION (Dec 15, 2026, later still — Jason's own
 * phone screenshot judged the second breathing room: the
 * disc had grown, but because the ring's footprint was
 * held, its OPENING never did — "the circle inside got
 * smaller and the continents are clipped off at the
 * edges... did we go bigger with the wreath and make it
 * smaller on the interior circumference?"). He was right:
 * measured on the asset, the decoupled ring's first tint
 * stood at r ≈ 467 units and its body at r ≈ 479 —
 * INSIDE the face edge (497) — so the greenery washed
 * over the disc's rim and the farthest coasts (r = 456.1)
 * stood only ≈ 4 px from the needles at phone width.
 * The room he asked for has to be VISIBLE SEA: a clear
 * ocean margin between every coast and the greenery.
 *
 * Pure geometry cannot give it: scaling the ring until
 * its body clears the rim by ≈ 16 phone px (r = 589
 * units) needs 2.007 units per image px, which walks
 * the body's outer edge to r ≈ 763 sheet px — over the
 * cartouche, the side engravings and the Revelation
 * block (their nearest ink, measured on the sheet
 * itself: subtitle's lowest strokes r ≈ 565 sheet px,
 * Revelation block's top r ≈ 625, angels' feet
 * r ≈ 800). The sheet has no room for a thicker-scaled
 * ring; the ring itself had to change proportion. So
 * the asset was re-proportioned, not re-seated: a radial
 * warp of the same crowned extraction
 * (public/images/map-wreath-photo-ring-wide-2026-12-15
 * .webp) carries the band's inner edge outward — source
 * radii 285–525 image px now render at 356–525 (the
 * band compressed to 70.4% of its radial thickness, the
 * outer edge unmoved) — while this overlay's CSS
 * geometry is UNCHANGED (frame 175.69%, left/top
 * −37.845%), so the ring's footprint on the sheet, and
 * every lettering clearance the earlier builds proved,
 * stands exactly as it was. Nothing was trimmed: every
 * berry, light and pinecone of the crowned wreath is
 * still present, carried outward by the warp; the
 * crowned sheet was not repainted, and the text-up
 * permission was again not needed.
 *
 * Measured on the shipped asset (720 rays): the first
 * tint now stands at r ≈ 578 units, the body at
 * r ≈ 588, the solid at r ≈ 600 — the whole disc face
 * (rim 497) shows inside the opening with the full
 * ≈ 16 px of breathing room at phone width between the
 * rim and the greenery's body (91 units ≈ 15.9 px), and
 * the farthest coast stands 132 units (≈ 23 px) of sea
 * and rim from the needles. No land under greenery
 * anywhere — the annulus the greenery vacated is the
 * disc's own ocean rim and the sheet beyond it.
 *
 * THE PADDING (Dec 15, 2026, later still — Jason, on the
 * corrected build: "we just need to have padding on the
 * top and bottom of the wreath so that the words don't
 * get covered up of the text — the other padding that's
 * INSIDE I mean — and make the map fill the rest of the
 * green space that was created by that padding"; played
 * back to him and confirmed by his tap before building).
 * He was right about the contact, and the sheet itself
 * proves it: measured on the sheet, the cartouche's
 * lowest ink (its bottom border, y ≈ 490 of 1844) stands
 * 562 px above the disc's centre, and the Revelation
 * paragraph's first line (y ≈ 1598) stands 546 px below
 * it — while the correction's ring let its bottom sector
 * stand DENSE (alpha > 200 over 90% of its mass) out to
 * r ≈ 614 sheet px, hanging over the paragraph's first
 * lines, and its top fade crossed the cartouche's radius.
 * The words were being touched; the standard now is a
 * visible band of open sheet between the greenery and
 * any letter, top and bottom.
 *
 * The build answers both halves of his sentence. (1)
 * THE PADDING: the new asset is one clean warp of the
 * ORIGINAL extraction (not a warp of a warp): a base
 * radial warp carries source radii 285–525 out to
 * 380–525, and a pole cap then draws the top and bottom
 * arcs in — along any ray, radii past a cap that follows
 * the words' own straight lines (dy ≤ 427 image px
 * upward, ≤ 415 downward) are compressed to 6% of their
 * excess, so the ring's top and bottom contours run
 * flatter, parallel to the cartouche and the paragraph,
 * while the side arcs keep the crowned wreath's full
 * depth. Measured on the shipped asset: top body ends at
 * r = 429 image px, bottom body at r = 420 — on the
 * sheet, the greenery's edge stands at y ≈ 537 at the
 * top and y ≈ 1554 at the bottom: ≈ 47 sheet px of open
 * sheet above it before the cartouche's border (≈ 11 px
 * on a phone), ≈ 44 below it before the paragraph's
 * first line (≈ 10 px on a phone). No needle, berry,
 * light or wisp touches a letter. (2) THE MAP FILLS THE
 * REST: the disc's seat widens again (w-[46.3%] →
 * w-[49.9%], centre unmoved) into the room the wider
 * opening creates — ≈ 186 px across on a 390 px phone —
 * and the correction's sea is NOT spent to buy it: the
 * ring's body still begins at r ≈ 460 sheet px, so the
 * rim-to-body margin holds at ≈ 65 sheet px (≈ 15 phone
 * px) and the farthest coast (r = 456.1 disc units,
 * 360 sheet px at this seat) still stands ≈ 100 sheet
 * px (≈ 23 phone px) of sea and rim from the needles.
 * No land under greenery anywhere. This overlay's frame
 * is re-derived for the new seat: the ring's footprint
 * on the sheet is unchanged in width (1288.5 sheet px —
 * side fade r ≈ 626 sheet px, as the correction left
 * it), so the frame is 163.02% of the wider disc box,
 * left/top −31.51%. The crowned sheet was not repainted
 * and no text moved: the padding is the ring's own
 * geometry, bought entirely from the wreath's arcs.
 *
 * THE ROUND WREATH (Dec 15, 2026, later still — Jason,
 * looking at the padded build on his own phone, named
 * the two faults himself: "the top and bottom edges of
 * this wreath are clipped off so it looks like it got
 * cut off with scissors, and the inner ring between the
 * actual map and the wreath is still green — fill that
 * with the map"). He was right on both. (1) THE
 * SCISSORED EDGES were the padding's own pole cap: it
 * drew the top and bottom arcs in until they ran flat
 * (outer contour r = 433 / 421 image px against the
 * sides' 519–524), and flat arcs read as slices. The
 * cap is retired. The new asset is ONE clean radial
 * warp of the original extraction — source radii
 * 285–525 render at 390–525, the same proportion on
 * every ray, no cap — so the ring is a natural round
 * wreath, and it is SIZED AND SEATED to fit the panel
 * instead of being flattened into it: its frame spans
 * 1094.4 sheet px (134.16% of the disc box, left/top
 * −17.08%), putting the fade's outer end at r ≈ 532
 * sheet px on every side. The words keep their
 * protection by fit, not by flattening: the top fade
 * ends at sheet y ≈ 520, ≈ 30 sheet px (≈ 7 px on a
 * phone) below the cartouche's lowest ink (y ≈ 490);
 * the bottom body ends at y ≈ 1580 and its last fade
 * tips at y ≈ 1584, ≈ 14–18 sheet px (≈ 3–4 px on a
 * phone) above the paragraph's first line (y ≈ 1598).
 * No needle, berry, light or wisp touches a letter.
 * (2) THE GREEN GAP is filled with the map: the disc's
 * seat widens (w-[49.9%] → w-[51.5%], centre unmoved)
 * until its rim (r ≈ 405 sheet px) meets the ring's
 * inner edge all the way around — the tint starts at
 * r ≈ 396 sheet px, the body at r ≈ 400–401 and the
 * solid needles at r ≈ 406, so the rim meets the body
 * head-on, kisses ≈ 5 sheet px into its first needles,
 * and the map's own ocean runs right up to the pine;
 * no sheet shows anywhere between the map and the
 * wreath. The greenery still covers no land: measured
 * on lib/world-map.json, the farthest coast stands at
 * r = 456.1 disc units ≈ 372 sheet px at this seat,
 * ≈ 28 sheet px (≈ 7 px on a phone) inside the body's
 * inner edge — the annulus the needles kiss is the
 * rim's own ocean. Measured on the shipped asset
 * (8 rays): tint 391–392 image px, body 395–396, on
 * every ray — the opening is round, as is the ring.
 *
 * One honest remainder, inherent to the crowned sheet
 * and not to this ring's placement: the sheet's own
 * painted ice ring (r ≈ 520–565 sheet px around the
 * same centre) still shows outside the wreath as a
 * pale halo ≈ 33 sheet px (≈ 8 px on a phone) wide.
 * A round ring big enough to swallow it whole
 * (r ≥ 565) would put greenery over the Revelation
 * paragraph (its first line stands 546 sheet px below
 * the centre; the plaque's ink 562 above — a centred
 * round ring that clears both caps at r ≈ 546), so
 * the halo stays: the sheet's own ice frame, even all
 * the way around now that the wreath inside it is
 * round and whole. The crowned sheet was not
 * repainted and no text moved.
 *
 * THE ENLARGEMENT (Dec 15, 2026, later — Jason, of the
 * round ring above: "it looks perfect but needs to be
 * larger covering the ice wall but the circle of the map
 * and the edges of the wreath on the inside are as we
 * want them connected like that"). The whole disc +
 * wreath assembly grew by k = 1.0564 from the same
 * centre (sheet circle centre 792/1052): the disc seat
 * in BodyHeartbeat is now w-[54.4%] and this overlay's
 * CSS is UNCHANGED (134.16%, left/top −17.08%), because
 * disc and ring scale together — the inner connection
 * is the shipped round's own, preserved by construction:
 * rim at 430.9 sheet px meeting the greenery body
 * (α > 128 from 427.1, solid from 431.4), ocean to the
 * pine, no land covered. The ring's outermost wisp now
 * ends at r = 562 sheet px: the painted ice ring
 * (r ≈ 520–566) is covered to α ≥ 40 at r 557.7, and
 * only scattered ice-peak tips at r 563–566 (≤ 4 sheet
 * px, ≈ 1 px on a phone) stand past the last wisp.
 * At the top, visible greenery (α > 40) stops at sheet
 * y ≈ 494.3, ≈ 4.3 sheet px below the cartouche's
 * lowest ink — the plaque stands untouched. The old
 * bottom constraint is gone by Jason's own word the
 * same hour: the Revelation paragraph that stood
 * lettered on the sheet's bottom band was, in his
 * words, "already kind of blurry," so it moved off the
 * sheet into live text directly below the map panel
 * (see BodyHeartbeat, after the map figure), and the
 * sheet was re-issued as map-corners-frame-ferguson-
 * solid-1584-swirlbase-2026-12-15.webp with that band
 * restored to the panel's plain deep-green ground
 * (letter-masked diffusion inpaint from the sheet's own
 * ground, angels/staff/vine/wall protected; 0
 * generations). The greenery's bottom now ends at
 * sheet y ≈ 1614 over blank ground. The seasonal flip
 * (SEASONAL_MAP_WREATH) is untouched.
 *
 * STEADY, NOT TWINKLING: the photograph is a still; nothing
 * in this component animates, so prefers-reduced-motion has
 * nothing to still, and the phone pays nothing for motion.
 * The same still at every visit, on server and browser
 * alike — there is nothing here to draw twice.
 */

export default function MapWreath() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute select-none"
      style={{ left: "-17.08%", top: "-17.08%", width: "134.16%" } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- the vine wreath is one graded photographic still; the image optimizer would recompress its leaves and tendrils */}
      <img
        src="/images/map-vine-wreath-ring-2026-12-28.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="block w-full select-none"
      />
    </div>
  );
}
