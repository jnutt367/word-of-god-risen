/**
 * The sea (Dec 4, 2026 — the REAL WATER install).
 *
 * Jason's road here, in his own words across one day: the painted
 * water, refined pass after pass, until he asked what the map would
 * look like with actual water — and then: "all that stuff that we
 * add just makes the real water look fake." So the sea is now real
 * footage of the sea itself, AS SHOT — no grade, no blend, no
 * painted base — slowed to one-fifth speed and looped, laid under
 * the true land and every light, with the life in the water (the
 * birds, the whale, the dolphins, the turtle, the fish, the
 * breathing shores) swimming over it unchanged. The creatures were
 * never the "stuff" he meant; they stay.
 *
 * TWO WATERS STAND AT THE READY (Jason: "Lets just have both at
 * the ready"):
 *
 *   LIVE — the DEEP water: "Top View of a Sea" by Polina (Pexels
 *   video 6788539, Pexels License — free to use, no attribution
 *   required). A deep green-navy slate, calm rolling swell, the
 *   white water riding as flecks and small breakers. Jason, on
 *   the proof: "lets try it — the water." Production encode:
 *   960x960, 24 fps, 12.0 s loop, ~1.30 MB.
 *
 *   READY — the LAMB water: "Top View of Flowing Water in Sea" by
 *   Kathleen Lamb (Pexels video 12339462, Pexels License). Dark
 *   sapphire surf, energetic white water — the first footage
 *   proof, crowned by Jason's heart the same day. Same treatment
 *   and shape (960x960, 24 fps, 12.0 s), ~2.19 MB, staged in
 *   public/images under the map-sea-lamb-* / map-sea-us-lamb-* /
 *   map-sea-strip-lamb-* addresses, wired to nothing.
 *
 * SWAPPING THE SEA IS CHANGING THE FOUR ADDRESSES BELOW (and
 * nothing else): the still is each water's own frame, so the
 * panel, the legend, the poster and every fallback follow.
 *
 * (Later the same day, the panel and the legend MOVE: Jason —
 * "I think America's map water should move too and maybe even
 * the legend." Two more addresses stand under the four: the
 * panel's loop and the strip's loop, each the live water
 * cropped in its own space exactly as its still was cropped
 * from the disc's frame — the panel's the frame's middle band
 * (y 196..884 of 1080), the strip's its middle third
 * (y 360..720) — encoded from the disc's own mp4, so the
 * motion's character is the disc's own. They play under the
 * disc's discipline (components/SeaMotion.tsx): the still
 * first as poster, reduced-motion sea and fallback; motion
 * only for readers who allow it; rest off-screen and on a
 * hidden tab. A still-only set (the crystal) points both
 * video addresses at "" and its panel and legend stand
 * still, as its disc does. The stills below keep their
 * addresses and their duties either way.)
 *
 * The stills are not a painted substitute: each is a true frame
 * of its water (the disc's at 1080x1080, the panel's and the
 * strip's cropped from the same frame), standing in wherever
 * motion cannot — a reader who prefers reduced motion, a browser
 * that cannot play the video, the moment before the video loads.
 * The sea never renders blank or black: the gradient beneath,
 * then the still, then the water itself.
 */
export const SEA_VIDEO = "/images/map-sea-illustrateddark-2026-12-04.mp4";
export const SEA_STILL = "/images/map-sea-illustrateddark-still-2026-12-04.webp";
export const SEA_US_STILL = "/images/map-sea-us-illustrateddark-2026-12-04.webp";
export const SEA_STRIP_STILL =
  "/images/map-sea-strip-illustrateddark-2026-12-04.webp";
export const SEA_US_VIDEO =
  "/images/map-sea-us-illustrateddark-2026-12-04.mp4";
export const SEA_STRIP_VIDEO =
  "/images/map-sea-strip-illustrateddark-2026-12-04.mp4";

/**
 * THE READY SETS — staged in public/images, wired to nothing,
 * each selectable by pointing the four addresses above at it
 * (Jason: "Lets just have both at the ready" — and then the
 * crystal too, "altogether a different version"):
 *
 *   THE LAMB WATER (footage alternate):
 *     video  /images/map-sea-illustrateddark-2026-12-04.mp4        (~2.19 MB)
 *     still  /images/map-sea-illustrateddark-still-2026-12-04.webp
 *     panel  /images/map-sea-us-illustrateddark-2026-12-04.webp
 *     strip  /images/map-sea-strip-illustrateddark-2026-12-04.webp
 *
 *   THE CRYSTAL WATER (the synthesized v6 line — our own drawn
 *   water at its clearest, the altogether-different version; it
 *   is a STILL texture, so selecting it means SEA_VIDEO = ""):
 *     still  /images/map-sea-crystal-2026-12-04.webp
 *     panel  /images/map-sea-us-crystal-2026-12-04.webp
 *     strip  /images/map-sea-strip-crystal-2026-12-04.webp
 *
 *   THE ILLUSTRATED WATER (the DEEP water in an illustrated
 *   finish — Jason, Dec 4, 2026, on the live deep water: "just
 *   make that illustrated and BAM"): the Polina footage itself,
 *   every frame rendered painterly — the micro-texture smoothed
 *   into soft color fields, value quantized to 8 steps and
 *   saturation to 6 on fixed thresholds, hue never touched, so
 *   the motion, the composition, the deep green-navy palette
 *   and the white water's own sparse distribution are the
 *   footage's own; nothing drawn in, nothing added. Same shape
 *   as the deep water (960x960, 24 fps, 12.0 s seamless loop):
 *     video  /images/map-sea-illustrateddark-2026-12-04.mp4        (~1.31 MB)
 *     still  /images/map-sea-illustrateddark-still-2026-12-04.webp
 *     panel  /images/map-sea-us-illustrateddark-2026-12-04.webp
 *     strip  /images/map-sea-strip-illustrateddark-2026-12-04.webp
 *
 *   THE ILLUSTRATED BUSY WATER (the LAMB water in the same
 *   illustrated finish — Jason, Dec 4, 2026: "Make an illustrated
 *   version of the busier water in case neither of what we see
 *   works"): the Lamb footage itself, rendered with the identical
 *   finish as the illustrated water above — micro-texture
 *   smoothed into soft color fields, value quantized to 8 steps
 *   and saturation to 6 on fixed thresholds, hue never touched —
 *   so the busy water's dark sapphire body, its motion, its
 *   composition and its energetic white water survive whole;
 *   nothing drawn in, nothing added. Same shape as the Lamb
 *   water (960x960, 24 fps, 12.0 s seamless loop):
 *     video  /images/map-sea-illustratedbusy-2026-12-04.mp4        (~1.70 MB)
 *     still  /images/map-sea-illustratedbusy-still-2026-12-04.webp
 *     panel  /images/map-sea-us-illustratedbusy-2026-12-04.webp
 *     strip  /images/map-sea-strip-illustratedbusy-2026-12-04.webp
 *
 *   THE ILLUSTRATED CALM WATER (the illustrated DEEP water with
 *   the white turned down — Jason, Dec 4, 2026, on the illustrated
 *   proof: "Really nice motion but less white please"): the same
 *   illustrated finish as the illustrated water above, plus a
 *   value ceiling inside the treatment — the top quantized value
 *   steps are remapped down to the sea's own pale mid-tone band,
 *   so the white water reads as faint light ON the water rather
 *   than bright patches. Measured on the same test frame: the
 *   bright near-white share falls from 14.1% (illustrated) to
 *   1.7% (illustrated calm). Motion, speed, composition and hue
 *   are the deep footage's own; nothing masked, nothing drawn
 *   in. Same shape (960x960, 24 fps, 12.0 s seamless loop):
 *     video  /images/map-sea-illustratedcalm-2026-12-04.mp4        (~1.16 MB)
 *     still  /images/map-sea-illustratedcalm-still-2026-12-04.webp
 *     panel  /images/map-sea-us-illustratedcalm-2026-12-04.webp
 *     strip  /images/map-sea-strip-illustratedcalm-2026-12-04.webp
 *
 *   THE ILLUSTRATED BLUE WATER (the illustrated calm water in
 *   OUR blue — Jason, Dec 4, 2026: "Could we change this back to
 *   our original blue that we loved — but keep the new
 *   characteristics?"): everything new stays — the illustrated
 *   finish, the footage's own motion and loop, the less-white
 *   ceiling — and only the hue family changes: every treated
 *   tone is re-based onto the azure ramp measured from the
 *   sphere reference and the painted sea (dark (5,27,52), base
 *   (41,97,142), light (132,183,221), pale (191,234,255)), value
 *   preserved exactly, saturation averaged with the ramp's so
 *   foam stays relatively pale. Measured on the same test frame:
 *   mean sea color (73,82,90) grey-slate -> (47,70,90) true
 *   azure, mean saturation 0.26 -> 0.53, and the bright
 *   near-white share falls to 0.0% — the pale patches now read
 *   as light azure on the water, never white. Same shape
 *   (960x960, 24 fps, 12.0 s seamless loop):
 *     video  /images/map-sea-illustrateddark-2026-12-04.mp4        (~1.05 MB)
 *     still  /images/map-sea-illustrateddark-still-2026-12-04.webp
 *     panel  /images/map-sea-us-illustrateddark-2026-12-04.webp
 *     strip  /images/map-sea-strip-illustrateddark-2026-12-04.webp
 *
 *   THE ILLUSTRATED DEPTH WATER (the illustrated blue with the
 *   light pulled down — Jason, Dec 4, 2026, viewing the blue
 *   live: "way less light coloring — maybe that secondary color
 *   is almost as dark as the primary, for depth and realism?"):
 *   the treated sea measured bimodal — a dark body (median value
 *   0.282) and a broad pale band plateaued at value 0.569-0.620
 *   covering 26.6% of the water. That band is the light coloring
 *   he meant. So the value axis is compressed above the body
 *   (identity to 0.35, slope 0.30 above it) BEFORE the azure
 *   re-base, and hue/saturation come from the same ramp at the
 *   compressed value — nothing reaches the ramp's light stops.
 *   The pale band lands at value ~0.41-0.43: dark water with a
 *   hint of lift, its shapes and motion untouched. Measured on
 *   the same test frame: mean sea color (47,70,90) -> (37,58,77),
 *   mean value 0.354 -> 0.303, the share of sea at value >= 0.45
 *   falls 26.6% -> 0.0%, the brightest tone 0.620 -> 0.427, and
 *   the near-white share stays 0.0% — the light patches never
 *   come back as white. The lights were checked on the darker
 *   water in the proof and read clean — the gold pops the harder
 *   for the deep ground. Land law re-verified: 0 of 77,896 land
 *   pixels differ between frames 4 s apart while 357,814 sea
 *   pixels move. Same shape (960x960, 24 fps, 12.0 s seamless
 *   loop):
 *     video  /images/map-sea-illustrateddark-2026-12-04.mp4        (~0.77 MB)
 *     still  /images/map-sea-illustrateddark-still-2026-12-04.webp
 *     panel  /images/map-sea-us-illustrateddark-2026-12-04.webp
 *     strip  /images/map-sea-strip-illustrateddark-2026-12-04.webp
 *
 *   THE ILLUSTRATED DARK WATER (the illustrated depth, darker
 *   yet — Jason, Dec 4, 2026, viewing the depth water live:
 *   "Maybe even darker yet still"): where the depth pass
 *   compressed only the top of the value axis, this pass pulls
 *   the WHOLE axis down — the depth compression first (so the
 *   pale band never comes back), then a uniform gain of 0.78 on
 *   every value, body and secondary alike, the secondary barely
 *   above the body. Hue and saturation come from the same azure
 *   ramp at the final darkened value. Measured on the same test
 *   frame, depth -> dark: mean sea color (37,58,77) ->
 *   (28,44,60), mean value 0.303 -> 0.236, the brightest tone
 *   0.427 -> 0.333, the share of sea at value >= 0.45 stays
 *   0.0% and the near-white share stays 0.0%. The pattern is
 *   not flattened: the illustrated finish's distinct value
 *   levels survive whole and the value spread scales with the
 *   axis (std 0.098 -> 0.077) — depth, not murk. The lights
 *   were checked on the darker water in the proof and pop the
 *   harder for it — the US gold disc, Singapore's double ring,
 *   Hong Kong's ring and the Philippines' pale ring all stand
 *   crisp. Land law re-verified: 0 of 77,896 land pixels differ
 *   between frames 4 s apart while 354,377 sea pixels move.
 *   Same shape (960x960, 24 fps, 12.0 s seamless loop):
 *     video  /images/map-sea-illustrateddark-2026-12-04.mp4        (~0.62 MB)
 *     still  /images/map-sea-illustrateddark-still-2026-12-04.webp
 *     panel  /images/map-sea-us-illustrateddark-2026-12-04.webp
 *     strip  /images/map-sea-strip-illustrateddark-2026-12-04.webp
 */
