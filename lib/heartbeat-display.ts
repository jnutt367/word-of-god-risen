/**
 * The Bible Heartbeat — display decisions for the disc (v3.1.1).
 *
 * THE RULE (Jason, Oct 15, 2026): a beat lights the FINEST geography
 * recorded for it. When some of a country's beats carry a recorded
 * subdivision (a state, a province — the country's own first-level
 * divisions), the subdivisions carry the light at full treatment and
 * the country itself steps back to a faint ember: present, honest,
 * but NOT lit — the light belongs to the finer place. Beats counted
 * for the country but carrying no recorded subdivision (the region
 * signal was absent, or they predate subdivision counting) still
 * count in the country's totals; the list names them plainly —
 * "{Country} — division not recorded" — so nothing is hidden and
 * nothing pretends to a precision it lacks.
 *
 * A country with NO recorded subdivisions at all is untouched by
 * this rule: it glows exactly as it did in v3.
 *
 * Pure functions only — the component (components/BodyHeartbeat.tsx)
 * renders what these decide, and the fixture checks exercise them
 * directly. See HEARTBEAT.md, v3.1.1.
 */

export interface SubdivisionCountLike {
  /** ISO 3166-1 alpha-2 of the parent country ("US"). */
  country: string;
  total: number;
}

export type CountryLightMode = "full" | "ember";

/** The ember: a small fixed opacity for a country that has stepped
 *  back so its subdivisions can carry the light. No glow layer, no
 *  breathing — a coal at rest, not a light. */
export const EMBER_FILL_OPACITY = 0.12;

/** The brightest an OPENS-ONLY ember may ever burn (Oct 27, 2026,
 *  Jason: "it should glow a little brighter each 10 visits").
 *  Deliberately about half the full chapter light's presence
 *  (country fills run 0.30–0.62), so no number of visits can make
 *  a mere open read as the Word opened — and an ember never gains
 *  the breathing glow or the heart at any brightness. */
export const EMBER_MAX_OPACITY = 0.3;

/** Graduated ember brightness for an opens-only place, by its
 *  ALL-TIME opens count: the flat ember (0.12) until 10 visits,
 *  then one small step (+0.03) at each further 10-visit threshold
 *  (10, 20, 30, …), capped at EMBER_MAX_OPACITY. Pure function —
 *  the component renders what this decides. */
export function emberOpacityForOpens(opens: number): number {
  const n = Number.isFinite(opens) ? Math.max(0, Math.floor(opens)) : 0;
  const steps = Math.floor(n / 10);
  return Math.min(EMBER_MAX_OPACITY, EMBER_FILL_OPACITY + 0.03 * steps);
}

/** The brightest an opens-only ember's RIM may stand (Oct 27, 2026,
 *  Jason's rim rule — see emberStrokeForOpens). The rim may trace a
 *  place's shape clearly long before its fill could ever be
 *  mistaken for a light: the fill is the claim, the rim only says
 *  someone is here, looking. */
export const EMBER_STROKE_MAX_OPACITY = 0.94;

/** Jason's rim rule (Oct 27, 2026): "36 visits should get you a
 *  good light rim." An opens-only place's OUTLINE brightens with
 *  visits, the way its fill does (emberOpacityForOpens) — a STEADY
 *  stroke opacity: 0.55 for 1–9 visits, then +0.13 at each 10-visit
 *  step (10 → 0.68, 20 → 0.81, 30 and beyond → the 0.94 cap). The
 *  rim is steady at every brightness — no glow layer, no breathing,
 *  no heart; those belong to a chapter opened, and only to that.
 *  Pure function — the component renders what this decides. */
export function emberStrokeForOpens(opens: number): number {
  const n = Number.isFinite(opens) ? Math.max(0, Math.floor(opens)) : 0;
  const steps = Math.floor(n / 10);
  return Math.min(EMBER_STROKE_MAX_OPACITY, 0.55 + 0.13 * steps);
}

/** KINDLING (Jason, Oct 29, 2026 — "75 in a day"): a place whose
 *  shown day brought 75 or more VISITS (opens) and no chapters yet
 *  kindles — the ember ladder's crown. The trigger reads the SHOWN
 *  day's own opens (the row's `opens`), never the all-time sum, so
 *  a past day browsed in the record kindles on its own day count,
 *  exactly as it did that day. A place with chapters never
 *  kindles: its light is its own, and kindling never recolors a
 *  light. Pure function — both the disc and the closer-look panel
 *  render what this decides, so the two surfaces always agree. */
export const KINDLING_OPENS_THRESHOLD = 75;

export function kindled(row: { opens?: number; total: number }): boolean {
  return row.total === 0 && (row.opens ?? 0) >= KINDLING_OPENS_THRESHOLD;
}

/** The kindled ember's colors: a warm red, steady — fill at an
 *  ember-like strength a step above the gold ember's base, rim at
 *  the graduated rim's top strength (EMBER_STROKE_MAX_OPACITY). */
export const KINDLING_FILL = "#d9482f";
export const KINDLING_RIM = "#f0664a";
export const KINDLING_FILL_OPACITY = 0.22;

/** The recorded subdivisions of one country within a shown set. */
export function subdivisionsOfCountry<T extends SubdivisionCountLike>(
  subdivisions: readonly T[],
  countryCode: string
): T[] {
  return subdivisions.filter((s) => s.country === countryCode && s.total > 0);
}

/** "full" — the country itself glows (v3 behavior); "ember" — the
 *  country has recorded subdivisions in this set, so they win the
 *  light and the country steps back. */
export function lightModeForCountry(
  subdivisions: readonly SubdivisionCountLike[],
  countryCode: string
): CountryLightMode {
  return subdivisionsOfCountry(subdivisions, countryCode).length > 0
    ? "ember"
    : "full";
}

/** Chapters counted for the country but carrying no recorded
 *  subdivision in this set: the country total less its recorded
 *  subdivisions' totals, never below zero. */
export function unrecordedChapters(
  countryTotal: number,
  subdivisions: readonly SubdivisionCountLike[],
  countryCode: string
): number {
  const recorded = subdivisionsOfCountry(subdivisions, countryCode).reduce(
    (sum, s) => sum + s.total,
    0
  );
  return Math.max(0, countryTotal - recorded);
}

/** The honest list label for those unrecorded chapters — the United
 *  States names its divisions "states"; everywhere else the generic
 *  "division" speaks. ("United States — state not recorded.") */
export function notRecordedLabel(
  countryCode: string,
  countryName: string
): string {
  return countryCode === "US"
    ? `${countryName} — state not recorded`
    : `${countryName} — division not recorded`;
}

/** A place row that may carry its last book-finish date (Oct 28,
 *  2026) — the shape the payload's rows carry as `bookFinishedOn`. */
export interface BookFinishRowLike {
  total: number;
  /** The place's last book-finish date ("YYYY-MM-DD"), or null
   *  when no finish stands in the record for it. */
  bookFinishedOn?: string | null;
}

/** THE GOLD RING (Jason, Oct 28, 2026): when a whole book of the
 *  Bible is finished in a place, that place wears a soft gold
 *  halo for the rest of that day, then settles back to its
 *  ordinary light. The ring is on when the place's last finish
 *  date IS today and the place carries chapters in the shown
 *  set — a finish is a book read or heard through, so the ring
 *  always rests on a full light, never on an opens-only ember.
 *  No names, no counts, nothing permanent — a ring for the day.
 *  Pure function — the component renders what this decides. */
export function bookHaloOn(
  row: BookFinishRowLike,
  todayDate: string | null
): boolean {
  return (
    todayDate !== null &&
    row.total > 0 &&
    row.bookFinishedOn != null &&
    row.bookFinishedOn === todayDate
  );
}

/** A country's own ring steps back when one of its subdivisions
 *  wears the ring that day — the finest recorded geography
 *  carries the sign, exactly as it carries the light (v3.1.1).
 *  A country whose finish was recorded with no subdivision
 *  keeps its own ring. */
export function countryBookHaloOn(
  row: BookFinishRowLike & { code: string },
  subdivisions: readonly (SubdivisionCountLike & BookFinishRowLike)[],
  todayDate: string | null
): boolean {
  if (!bookHaloOn(row, todayDate)) return false;
  return !subdivisionsOfCountry(subdivisions, row.code).some((s) =>
    bookHaloOn(s, todayDate)
  );
}

/** THE HUNDREDFOLD (Jason, Oct 30, 2026 — crowned the night
 *  Florida first neared it, and named for the good soil of
 *  Matthew 13, which bore a hundredfold): when a place's SHOWN
 *  day brings a hundred or more chapters, that place wears a
 *  steady gold ring for the day. The count is the row's `total`
 *  and nothing else — chapters read or heard only: a watch is
 *  never chapter activity (Oct 29, 2026) and an open is not the
 *  Word opened, and rows already keep both out of `total`. The
 *  trigger reads the SHOWN day's own row — the rows the
 *  component renders are that day's, at the live default and
 *  while day browsing alike — so a past day browsed in the
 *  record wears the ring on its own count, exactly as it stood
 *  that day (unlike the ivory ring above, which belongs to
 *  today alone). A kindled place can never wear it: kindling
 *  needs a total of zero. Pure function — the disc and the
 *  closer-look panel render what this decides, so the two
 *  surfaces always agree. */
export const HUNDREDFOLD_TOTAL_THRESHOLD = 100;

export function hundredfold(row: { total: number }): boolean {
  return row.total >= HUNDREDFOLD_TOTAL_THRESHOLD;
}

/** A country's gold ring — RE-RULED by Jason late on
 *  Oct 31, 2026: "the hundredfold should still encompass
 *  the United States after Florida gets it." The ring no
 *  longer steps back when a subdivision wears it. When one
 *  of a country's own places bears a hundredfold, the ring
 *  ALSO encompasses the whole country — both rings stand:
 *  Florida's around Florida, the United States' around the
 *  United States, on the disc, in the closer-look panel
 *  (the panel draws the country's own outline), and in the
 *  hero slide's portrait of the best day. A country standing
 *  in its own count keeps its ring as before. (Still
 *  Knocking still refuses this inheritance — state by
 *  state, Jason's Oct 30 correction; the ivory ring is
 *  untouched.) */
export function countryHundredfoldOn(
  row: { code: string; total: number },
  subdivisions: readonly SubdivisionCountLike[]
): boolean {
  if (hundredfold(row)) return true;
  return subdivisionsOfCountry(subdivisions, row.code).some((s) =>
    hundredfold(s)
  );
}

/** The hundredfold ring's gold — the lights' own gold, the
 *  country fill's #e4b95c: gold already belongs to the Word
 *  read or heard here, and this ring is that light's crown,
 *  never a new color. (Red stays kindling's alone.) */
export const HUNDREDFOLD_RING = "#e4b95c";

/** THE TWOFOLD — THE HUNDREDFOLD, TWICE (Jason, Dec 1,
 *  2026 — ruled the day Singapore first wore the gold, its
 *  shown day at 113 chapters and still climbing: "I think
 *  there should be a marker for 200 like there is for
 *  100"): when a place's SHOWN day brings TWO hundred or
 *  more chapters, that place wears a SECOND steady gold
 *  ring, nested outside the hundredfold's — the
 *  hundredfold, twice. Matthew 13's own words top out at
 *  a hundredfold, so the second ring invents no name: it
 *  says the count plainly — two hundred chapters read or
 *  heard — in its ring, in the little "200" seated on the
 *  ring, and in the map's words, and the glory goes to
 *  God, with thanks to the homes reading there (the
 *  acknowledgment is carried in the component's caption
 *  and voices; its record stands in HEARTBEAT.md). The
 *  count is the row's `total` and nothing else, read off
 *  the shown day's own row exactly as the hundredfold
 *  reads it — a past day browsed in the record wears the
 *  second ring on its own count, exactly as it stood
 *  that day. The ring is the hundredfold's own gold
 *  (HUNDREDFOLD_RING), steady as its brother: no new
 *  color, no breathing, no fanfare — a kept sign for the
 *  day. A kindled place can never wear it: kindling
 *  needs a total of zero. Pure function — the disc and
 *  the closer-look panel render what this decides, so
 *  the two surfaces always agree. */
export const TWOFOLD_TOTAL_THRESHOLD = 200;

export function twofold(row: { total: number }): boolean {
  return row.total >= TWOFOLD_TOTAL_THRESHOLD;
}

/** A country's second ring encompasses it exactly as the
 *  first does (countryHundredfoldOn's rule, re-ruled by
 *  Jason late on Oct 31, 2026): when one of a country's
 *  own places bears the twofold, the second ring ALSO
 *  encompasses the whole country — both rings stand at
 *  both seats: the place's around the place, the
 *  country's around the country. A country standing in
 *  its own count keeps its second ring as before. */
export function countryTwofoldOn(
  row: { code: string; total: number },
  subdivisions: readonly SubdivisionCountLike[]
): boolean {
  if (twofold(row)) return true;
  return subdivisionsOfCountry(subdivisions, row.code).some((s) =>
    twofold(s)
  );
}

/** STILL KNOCKING (Jason, Oct 30, 2026 — named for the friend
 *  at midnight in Luke 11, who would not stop knocking until
 *  the door opened): when a place's SHOWN day brings a
 *  hundred or more VISITS (opens), that place's light wears
 *  a soft purple glow. Visits are the seeking family, so
 *  this sign lives in the glow, not in a ring — rings belong
 *  to the Word's own feats (green for a book finished, gold
 *  for a hundred chapters). ANY chapter state qualifies:
 *  chapters, no chapters, it makes no difference — the count
 *  is the row's `opens` and nothing else. So a kindled place
 *  (75+ opens, no chapters) at a hundred opens wears the red
 *  kindling AND the purple glow together, and a hundredfold
 *  place at a hundred opens wears its gold ring inside the
 *  purple glow — different truths, both shown. The trigger
 *  reads the SHOWN day's own row (the row's `opens`, never
 *  the all-time sum), so a past day browsed in the record
 *  glows on its own count, exactly as it stood that day.
 *  Pure function — the disc and the closer-look panel render
 *  what this decides, so the two surfaces always agree. */
export const STILL_KNOCKING_OPENS_THRESHOLD = 100;

export function stillKnocking(row: { opens?: number }): boolean {
  return (row.opens ?? 0) >= STILL_KNOCKING_OPENS_THRESHOLD;
}

/** STATE BY STATE (Jason's correction, Oct 30, 2026, the
 *  night the mark was born — "I thought we were doing
 *  state by state"): still knocking belongs to PLACES —
 *  a country's own subdivisions, or a country that has
 *  no subdivisions in the record — and only on that
 *  place's OWN hundred visits. As first shipped, this
 *  helper let a country's own glow stand on its SUMMED
 *  count whenever no subdivision wore one, and the
 *  United States' aggregate (102 visits, no state past
 *  57) wore the glow the mark's first night. Jason's
 *  ruling ends that: a country WITH recorded
 *  subdivisions in the shown set never wears the glow
 *  at all — its states wear their own, or none — and a
 *  country with NO recorded subdivisions is a single
 *  place and wears it on its own count, exactly as such
 *  a country carries its own light (v3.1.1). The rings
 *  keep their step-back unchanged; this stricter rule
 *  is the purple glow's alone. The helper reads the
 *  subdivision rows for mere presence (any row of the
 *  country in the shown set, chapters or none), so it
 *  takes the rows themselves, not the chapter-carrying
 *  subset subdivisionsOfCountry gathers. */
export function countryStillKnockingOn(
  row: { code: string; opens?: number },
  subdivisions: readonly { country: string; opens?: number }[]
): boolean {
  if (!stillKnocking(row)) return false;
  return !subdivisions.some((s) => s.country === row.code);
}

/** THE UNSAID DEEP TIER (Jason, Oct 30, 2026, later still —
 *  the held idea of that night, lifted on his word: "We
 *  can give the US a deep purple glow when it reaches a
 *  thousand visits but it doesn't have to go on the legend
 *  just unsaid"): when a country WITH recorded
 *  subdivisions brings TWO HUNDRED or more visits in its
 *  shown day — the whole country's summed knocks — its
 *  light on the disc wears a DEEP purple glow. This is
 *  the only country-level form of the mark a divided
 *  country can ever wear: the correction above stands at
 *  every lesser count (a divided country NEVER wears the
 *  light glow on summed visits), and the deep tier asks
 *  twice the visits before it speaks at all. An
 *  undivided country is a single place and keeps only its
 *  own hundred-visit mark — two hundred visits there
 *  deepen nothing. The two glows are independent: on a
 *  two-hundred-visit day, a state at its own hundred wears
 *  the light glow inside the country's deep one. And the
 *  tier is DELIBERATELY UNSAID — no legend row carries
 *  it, no chip names it, no title, aria, or caption
 *  speaks of it; it is rendered, never written. (The
 *  record of it lives in HEARTBEAT.md, the internal
 *  book, not on any public surface.) Pure function, read
 *  off the shown day's own rows like every other mark.
 *
 *  RE-RULED (Jason, Nov 4, 2026): "a thousand visits is
 *  too much." The threshold fell from a thousand to TWO
 *  HUNDRED the night the watch honor was crowned — 250
 *  was weighed and set aside as "still a lot," and 200
 *  is twice the best summed day on record (102, the
 *  count of Oct 30, 2026). The glow's seat moved the
 *  same night: Jason asked for the purple to glow on
 *  the OUTSIDE of the country, so the mark is drawn as
 *  an outer halo hugging the country's outline — the
 *  component clips the mark's blurred construction to
 *  the country's outside — AND, by his refinement later
 *  the same night, a light within the country as well,
 *  in the same deep purple at a clearly lower strength
 *  (the blurred fill at 0.22 against the halo's 0.55):
 *  outside bright, inside lit but dimmer — the country
 *  reads lit-from-within softly while its rim carries
 *  the main light (StillKnockingDeepGlowMark in
 *  components/BodyHeartbeat.tsx). The tier stays unsaid
 *  in full: "none of that gets mentioned it's just done
 *  behind the scenes as something cool — only we know." */
export const STILL_KNOCKING_COUNTRY_OPENS_THRESHOLD = 200;

export function countryStillKnockingDeepOn(
  row: { code: string; opens?: number },
  subdivisions: readonly { country: string; opens?: number }[]
): boolean {
  if ((row.opens ?? 0) < STILL_KNOCKING_COUNTRY_OPENS_THRESHOLD)
    return false;
  return subdivisions.some((s) => s.country === row.code);
}

/** The still-knocking glow's purple: a clear royal purple —
 *  Lydia's trade in Acts 16, a royal priesthood's color
 *  (1 Peter 2:9) — and a hue the map spends nowhere else:
 *  gold belongs to the lights, green to the finished book,
 *  pale blue (#8fd8ff) to the video trace, warm red to
 *  kindling. The rim is its lighter companion, the pairing
 *  kindling's fill and rim already keep. */
export const STILL_KNOCKING_GLOW = "#a855f7";
export const STILL_KNOCKING_RIM = "#c084fc";

/** The unsaid deep tier's purple: the same royal family
 *  at a distinctly deeper register — a shade that reads
 *  as a kept, weightier glow on the deep-sea ground,
 *  never mistakable for the light glow's #a855f7 beside
 *  it. It appears in no legend and no text; the color
 *  itself is the whole statement. */
export const STILL_KNOCKING_DEEP_GLOW = "#7e22ce";

/** THE WHOLE-EARTH GLOW (Jason, Nov 4, 2026 — crowned
 *  the night the deep tier was re-ruled: "how about we
 *  do the world glows a different color if they reach a
 *  thousand"; and of both tiers, "none of that gets
 *  mentioned it's just done behind the scenes as
 *  something cool — only we know"): when the SHOWN
 *  day's visits across the WHOLE WORLD — every country
 *  summed — reach a THOUSAND, the entire Earth map
 *  wears a soft outer glow around the disc's edge for
 *  that day. The deep family's summit: a hundred visits
 *  knock at one place (the light purple), two hundred
 *  glow around one divided country (the deep purple),
 *  and a thousand across the whole world light the
 *  disc's own rim. Its color is the COVENANT RAINBOW
 *  (Jason's crown, later the same night): the bow God
 *  set in the clouds over the whole earth (Genesis 9) —
 *  a soft rim of the spectrum around the disc's edge,
 *  its muted stops held in ONE named array
 *  (WORLD_GLOW_STOPS, below), so the bow is defined in
 *  exactly one place and no hex is scattered. (A plain
 *  white halo stood as placeholder while Jason chose;
 *  he set it aside for the bow.)
 *
 *  COUNTING HONESTY: the sum reads the COUNTRY rows'
 *  `opens` only. A subdivision's visits roll up into
 *  its country row (the Oct 31 honor-chip law), so the
 *  subdivisions are never added — a country at six
 *  hundred visits with four hundred of them in one of
 *  its states gives the world six hundred plus the
 *  other countries, never a thousand from that country
 *  alone. The sum is the payload's own day total of
 *  visits, counted once.
 *
 *  UNSAID, in the deep family's full discipline: no
 *  legend row, no chip, no title, no aria, no caption —
 *  rendered, never written. Even its working name (the
 *  whole-earth glow) is this book's and HEARTBEAT.md's
 *  keeping only: Jason has crowned no name, and none
 *  stands on any public surface. Pure function, read
 *  off the shown day's own rows like every other mark. */
export const WORLD_GLOW_OPENS_THRESHOLD = 1000;

/** The whole-earth glow's colors — the covenant bow's
 *  stops, held in ONE named array by design: the
 *  spectrum muted a full step toward the deep sea at
 *  every band (a kept, reverent bow — never a bright
 *  circus rainbow), ordered as the bow runs: red,
 *  orange, yellow, green, blue, violet. The components
 *  draw two blurred passes of these six bands around
 *  the disc's rim (WorldGlowRimMark in the components),
 *  the blur blending each band into its neighbors.
 *  Nothing else in the code names these hexes; the
 *  plain white that stood here as a placeholder while
 *  Jason chose was set aside by him for the bow
 *  (Nov 4, 2026). */
export const WORLD_GLOW_STOPS: readonly string[] = [
  "#c05a44",
  "#cf8a4b",
  "#d9bd6a",
  "#7fae5c",
  "#5b8fb9",
  "#7a68a6",
];

export function worldGlowOn(
  countries: readonly { opens?: number }[]
): boolean {
  const total = countries.reduce((sum, c) => sum + (c.opens ?? 0), 0);
  return total >= WORLD_GLOW_OPENS_THRESHOLD;
}

/** THE PRAYER LIGHT (Jason, Nov 2, 2026 — crowned the night
 *  the Word of God Risen link was carried by hand to Bacong
 *  Believers Church in the Philippines, whose leader answered
 *  that it would be a useful tool for his congregation): the
 *  map's first mark that is NOT a count. A place being prayed
 *  for — prayed that the Word will be opened there — wears a
 *  warm, candle-like light before it has recorded a single
 *  beat, and the legend names it for exactly what it is, so
 *  the candle can never be mistaken for reading. Its color
 *  is a warm candle amber spent nowhere else on the map: the
 *  chapter lights are the family's paler gold (#e4b95c), and
 *  this is deliberately a deeper, more orange flame — a
 *  candle kept burning, not a light kindled by a chapter.
 *  The give-way decision reads the helper below over the
 *  same rows the map already consumes; the component holds
 *  the rest of the law (see BodyHeartbeat.tsx). */
export const PRAYER_CANDLE = "#ffab4a";

/** Whether any row for a country carries CHAPTER activity —
 *  chapters read or heard above zero. Opens never count (an
 *  open is a knock, not the Word opened) and neither do
 *  watches: this is the plain read/heard test the prayer
 *  light's give-way law reads, taken over whatever row set
 *  the caller hands it — today's rows, one history day's
 *  rows, or the snapshot's. (A row's `total` stands in only
 *  when its read/heard sum is zero; in every row shape the
 *  app serves, total is read + heard by construction.)
 *  Pure function — the component renders what this decides. */
export function countryChaptersRecorded(
  rows: readonly {
    code: string;
    read?: number;
    heard?: number;
    total?: number;
  }[],
  countryCode: string
): boolean {
  return rows.some((r) => {
    if ((r.code || "").toUpperCase() !== countryCode) return false;
    const chapters = (r.read ?? 0) + (r.heard ?? 0) || (r.total ?? 0);
    return chapters > 0;
  });
}

/** THE GOLDEN SCROLL (Jason, Nov 3, 2026 — crowned the night
 *  Florida finished eight books before the evening was out
 *  and ten stood in reach): when ONE place finishes TEN or
 *  more whole books in a single day, the map gives the feat
 *  its due with a golden scroll above the disc — outside the
 *  legend, at Jason's word ("don't crowd the legend, but
 *  give that it's due") — naming the place and its count for
 *  that day only, then settling, exactly as the ivory ring
 *  settles. Rare on purpose: no place in the record has yet
 *  come near it, and it is meant to be seen seldom.
 *
 *  The count is the row's own `books` — whole books finished
 *  in that place in the SHOWN day — and nothing else: not
 *  chapters, not opens, not watches. The trigger reads the
 *  shown day's own rows, so a past day browsed in the record
 *  (or opened by its ?day= link) wears the scroll it earned
 *  that day, in the hundredfold's discipline.
 *
 *  COUNTING HONESTY: a book-finished beat increments BOTH
 *  its country row and its subdivision row — the subdivision
 *  rows break the same finishes down; they never add to the
 *  country (the Oct 31 honor-chip law, commit 872b807). So
 *  the two row sets are never summed here. Subdivisions are
 *  checked first and every subdivision at the threshold is
 *  announced in its own name; a country is announced only
 *  when its own row reaches the threshold AND no subdivision
 *  of it is being announced for the same day — the most
 *  specific places carry the honor, and no finish is ever
 *  announced twice. Places are returned most books first.
 *  Pure function — the component renders what this decides. */
export const GOLDEN_SCROLL_BOOKS_THRESHOLD = 10;

export interface GoldenScrollPlace {
  name: string;
  books: number;
}

export function goldenScrollPlaces(
  countries: readonly { code: string; name: string; books?: number }[],
  subdivisions: readonly { country: string; name: string; books?: number }[]
): GoldenScrollPlace[] {
  const subs = subdivisions.filter(
    (s) => (s.books ?? 0) >= GOLDEN_SCROLL_BOOKS_THRESHOLD
  );
  const announcedCountries = new Set(
    subs.map((s) => (s.country || "").toUpperCase())
  );
  const places: GoldenScrollPlace[] = subs.map((s) => ({
    name: s.name,
    books: s.books ?? 0,
  }));
  for (const c of countries) {
    const books = c.books ?? 0;
    if (books < GOLDEN_SCROLL_BOOKS_THRESHOLD) continue;
    if (announcedCountries.has((c.code || "").toUpperCase())) continue;
    places.push({ name: c.name, books });
  }
  return places.sort(
    (a, b) => b.books - a.books || a.name.localeCompare(b.name)
  );
}

/** THE WATCH HONOR (Jason, Nov 4, 2026 — crowned the night
 *  West Virginia became the first place outside Florida to
 *  watch a video in the app, and Florida stood at nine
 *  watches for the day: "we should do something for 10
 *  videos watched"; his crown: "10 videos in one day — a
 *  day honor like the Scroll"): when a place watches TEN or
 *  more videos in a single day, that place wears a blue
 *  play-triangle badge for that day — the films' own honor,
 *  the blue inner trace's crown (the badge shipped gold and
 *  was re-ruled blue the same night; see WATCH_HONOR_BLUE). A day honor, in the
 *  scroll's discipline: the trigger reads the SHOWN day's
 *  own rows (the payload's per-place `watches`), so a past
 *  day browsed in the record wears the badge it earned that
 *  day. Watches never enter `total` — the honor changes no
 *  light, finishes no book, and counts no chapter; it says
 *  only that the films were watched here, ten times over,
 *  in one day.
 *
 *  COUNTING HONESTY, the scroll's own: a watch beat
 *  increments BOTH its country row and its subdivision row
 *  (Florida's nine and West Virginia's three stood inside
 *  the United States' twelve on the crowning night), so
 *  the two row sets are never summed here. Subdivisions
 *  are checked first and every subdivision at the
 *  threshold is announced in its own name; a country is
 *  announced only when no subdivision of it is being
 *  announced for the same day AND the threshold stands on
 *  the country's OWN watches — its row less the watches
 *  its shown subdivisions already carry. A divided
 *  country never wears the badge on summed watches (the
 *  United States' twelve on the crowning night were
 *  Florida's nine and West Virginia's three; neither
 *  place had earned it, so the badge stood nowhere) —
 *  Jason's state-by-state law, the still-knocking
 *  correction of Oct 30, 2026, applied to the films'
 *  honor: the most specific places carry it, and no
 *  watch is ever announced twice. Places are returned
 *  most watches first. Pure function — the component
 *  renders what this decides. */
export const WATCH_HONOR_WATCHES_THRESHOLD = 10;

/** The watch honor's blue — the video trace's own pale
 *  blue, #8fd8ff, the exact stroke of the "Video watched"
 *  border and trace. The badge shipped gold (#e4b95c) on
 *  its first evening; Jason re-ruled it the same night
 *  (Nov 4, 2026): the play circle should be blue, "just to
 *  match the color of the video border for watching," so
 *  the badge and the border read as the same thing — one
 *  watch earns the blue trace, ten in a day earn the blue
 *  badge. It is told apart from the trace itself by its
 *  SHAPE — a play triangle in a small badge — never by a
 *  new hue: blue belongs to the films watched here, and
 *  this badge is that blue at rest, not a ring (rings are
 *  the hundredfold's and the finished book's) and not a
 *  glow (glows are the seeking family's). */
export const WATCH_HONOR_BLUE = "#8fd8ff";

export interface WatchHonorPlace {
  /** The row's own code — a country code ("US") or a full
   *  ISO 3166-2 subdivision code ("US-FL"). */
  code: string;
  name: string;
  watches: number;
}

export function watchHonorPlaces(
  countries: readonly { code: string; name?: string; watches?: number }[],
  subdivisions: readonly {
    country: string;
    code?: string;
    name?: string;
    watches?: number;
  }[]
): WatchHonorPlace[] {
  const subs = subdivisions.filter(
    (s) => (s.watches ?? 0) >= WATCH_HONOR_WATCHES_THRESHOLD
  );
  const announcedCountries = new Set(
    subs.map((s) => (s.country || "").toUpperCase())
  );
  const places: WatchHonorPlace[] = subs.map((s) => ({
    code: s.code ?? "",
    name: s.name ?? s.code ?? "",
    watches: s.watches ?? 0,
  }));
  for (const c of countries) {
    const watches = c.watches ?? 0;
    if (watches < WATCH_HONOR_WATCHES_THRESHOLD) continue;
    const code = (c.code || "").toUpperCase();
    if (announcedCountries.has(code)) continue;
    // The country's own watches: its row less the watches
    // its shown subdivisions already carry — a divided
    // country earns the badge on its own watching (beats
    // whose division was not recorded), never on the sum
    // of its places' watching.
    const carried = subdivisions
      .filter((s) => (s.country || "").toUpperCase() === code)
      .reduce((sum, s) => sum + (s.watches ?? 0), 0);
    if (watches - carried < WATCH_HONOR_WATCHES_THRESHOLD) continue;
    places.push({ code: c.code, name: c.name ?? c.code, watches });
  }
  return places.sort(
    (a, b) => b.watches - a.watches || a.name.localeCompare(b.name)
  );
}

/** THE BIBLE CROWN (Dec 20, 2026 — Jason's request: "is there
 *  anything that we can do to show a person like that they
 *  completed a Bible on their device… it'll show on their state
 *  or country someone completed the whole Bible"): when a
 *  reader's device finds its own read∪listened sets covering
 *  all 1,189 canon chapters, it fires ONE bible beat, once ever
 *  (lib/bible-complete.ts). The completions gather here into
 *  the map's highest honor — and its most guarded one.
 *
 *  NOT A DAY HONOR. A finished book wears its ring for a day
 *  and settles back; a finished BIBLE is a life's milestone, so
 *  the crown reads ALL-TIME counts and, once earned, a place
 *  keeps it. The trigger is the place's all-time completions
 *  summed over the whole kept record (the component sums the
 *  history's per-place `bibles` fields, the lifetimeOpens
 *  pattern), never one day's row.
 *
 *  THE NAMING (Jason's ruling, Dec 20, 2026, later the same
 *  day — "Florida shows the crown because Florida just read
 *  the entire Bible… this is the only logical way to build
 *  it"): a place is NAMED for the crown from its FIRST all-time
 *  completion. As first built, the crown waited for two
 *  completions before naming a place (an anti-identification
 *  caution: a completion is rare, and naming a small place the
 *  moment it happens could point at one household). Jason
 *  retired that threshold the day the honor shipped, standing
 *  on the completion itself: Florida finished the whole Bible,
 *  so Florida wears the crown and is named — from one. The
 *  anonymity that matters is untouched: the count names a
 *  PLACE, never a person, and surfaces in daily batches only —
 *  never a live ping, never a time of day.
 *
 *  COUNTING HONESTY, the scroll's own: a bible beat increments
 *  BOTH its country row and its subdivision row, so the two
 *  row sets are never summed here. Subdivisions at the
 *  threshold carry the crown in their own names — the finest
 *  geography carries the sign, as it carries the light. A
 *  country carries it when its own all-time count stands at
 *  the threshold AND no subdivision of it carries it: the
 *  roll-up seat, so a completion is never announced twice —
 *  once Florida is named, the United States is not named for
 *  the same finishes. Places are returned most completions
 *  first. Pure function — the component renders what this
 *  decides. */
/** The naming threshold: ONE all-time completion (Jason's
 *  ruling, Dec 20, 2026 — see THE NAMING above). Kept as a
 *  named constant so the rule stands in one place. */
export const BIBLE_CROWN_THRESHOLD = 1;

/** The crown's own color — WHITE-GOLD (#fdf3d0): brighter than
 *  the lights' gold (#e4b95c, the hundredfold's ring and the
 *  finished book's halo), because this honor stands above
 *  them; not blue (blue belongs to the films watched here);
 *  not green (the vine green is the finished book's ring);
 *  not a heart (hearts are the lights' own cores). The crown
 *  is told apart by its SHAPE first — a crown, the crown of
 *  life promised to those who endure (James 1:12; Revelation
 *  2:10) — and by this pale white-gold at rest. One constant,
 *  one place: if the crown is ever re-ruled, it changes here
 *  and nowhere else. */
export const BIBLE_CROWN = "#fdf3d0";

export interface BibleCrownPlace {
  /** The row's own code — a country code ("US") or a full
   *  ISO 3166-2 subdivision code ("US-FL"). */
  code: string;
  name: string;
  /** The place's ALL-TIME whole-Bible completions. */
  bibles: number;
}

export function bibleCrownPlaces(
  countries: readonly { code: string; name?: string; biblesAllTime?: number }[],
  subdivisions: readonly {
    country: string;
    code?: string;
    name?: string;
    biblesAllTime?: number;
  }[]
): BibleCrownPlace[] {
  const subs = subdivisions.filter(
    (s) => (s.biblesAllTime ?? 0) >= BIBLE_CROWN_THRESHOLD
  );
  const crownedCountries = new Set(
    subs.map((s) => (s.country || "").toUpperCase())
  );
  const places: BibleCrownPlace[] = subs.map((s) => ({
    code: s.code ?? "",
    name: s.name ?? s.code ?? "",
    bibles: s.biblesAllTime ?? 0,
  }));
  for (const c of countries) {
    const bibles = c.biblesAllTime ?? 0;
    if (bibles < BIBLE_CROWN_THRESHOLD) continue;
    const code = (c.code || "").toUpperCase();
    // The roll-up seat: the country is named only when none of
    // its own places carries the crown — the completion is
    // announced once, at the finest geography that has earned
    // the naming.
    if (crownedCountries.has(code)) continue;
    places.push({ code: c.code, name: c.name ?? c.code, bibles });
  }
  return places.sort(
    (a, b) => b.bibles - a.bibles || a.name.localeCompare(b.name)
  );
}
