/**
 * The narration bus — one small signal the whole app can hear:
 * "the Word is being read aloud somewhere right now."
 *
 * Why it exists (House Sound, Nov 30, 2026): the app's house bed +
 * pulse (components/HouseSound.tsx) must sit LOW under Scripture
 * while any narration sounds, and rise again when it ends. The
 * narration players cannot be found by listening for media-element
 * events on the document: the reader's ListenButton plays through
 * detached `new Audio()` elements (their events never reach the
 * document), and its device-voice fallback uses speechSynthesis,
 * which has no media element at all. So the players say it
 * themselves, here — dispatch only; this module changes nothing
 * about what plays, when, or how loud.
 *
 * Sources are refcounted by id, so two players can never talk over
 * the signal: the bed stays ducked until the LAST voice stops.
 * HouseSound also folds in the media elements that do live in the
 * document (e.g. ParableAudio's <audio controls>) on its own side.
 */

const EVENT = "wogr:narration";

const active = new Set<string>();

function emit() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(EVENT, { detail: { active: active.size > 0 } })
  );
}

/** A narration source started sounding under this id. */
export function narrationStart(id: string): void {
  const was = active.size;
  active.add(id);
  if (was === 0 && active.size === 1) emit();
}

/** A narration source stopped (paused, ended, stopped, unmounted). */
export function narrationStop(id: string): void {
  if (active.delete(id) && active.size === 0) emit();
}

/** Is any bus-announced narration sounding right now? */
export function narrationActive(): boolean {
  return active.size > 0;
}

/** Subscribe to narration starting/stopping. Returns an unsubscribe. */
export function onNarrationChange(fn: (active: boolean) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => {
    fn(!!(e as CustomEvent<{ active: boolean }>).detail?.active);
  };
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
