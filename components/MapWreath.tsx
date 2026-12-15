"use client";

import type { CSSProperties } from "react";

/**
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
 * component fetches a still, it generates nothing).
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
      style={{ left: "-37.845%", top: "-37.845%", width: "175.69%" } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- the crowned wreath is one graded photographic still; the image optimizer would recompress its needles and lights */}
      <img
        src="/images/map-wreath-photo-ring-2026-12-15.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="block w-full select-none"
      />
    </div>
  );
}
