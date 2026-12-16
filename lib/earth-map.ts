/**
 * The Earth Map door's shared word with the rest of the app
 * (Dec 15, 2026 — components/EarthMapDoor.tsx).
 *
 * - EARTH_MAP_JOURNEY_EVENT ("wogr:earth-map-journey"): rung by
 *   the hero's Earth Map door the moment a reader takes the trip
 *   to the map. Ask Teddy hears it and closes his panel if it is
 *   open, so his welcome never rides over the arriving map — the
 *   same courtesy the arrow tour shows him (it waits for his
 *   panel to close before it speaks), returned the other way.
 */

export const EARTH_MAP_JOURNEY_EVENT = "wogr:earth-map-journey";

/** Ring the bell: a reader is travelling to the Earth map. */
export function announceEarthMapJourney() {
  try {
    window.dispatchEvent(new Event(EARTH_MAP_JOURNEY_EVENT));
  } catch {
    /* no window — nothing to ring */
  }
}
