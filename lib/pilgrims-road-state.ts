/**
 * The Pilgrim's Road — saved journey state.
 *
 * Follows the app's proven per-reader pattern (lib/progress.ts): state lives
 * on the reader's own device in localStorage. No account, no backend.
 * The game engine (public/pilgrims-road/game.js) reads and writes through
 * these helpers when the app shell provides them as window.PRState.
 */
export interface PilgrimsRoadSave {
  completed: boolean;
  litBethlehem: boolean;
  journal: { place: string; ref: string; quote: string; taught: string }[];
  recallDone: boolean;
  /** Mark road (Quest One, Mark 1) — optional so prototype-era saves still parse. */
  markCompleted?: boolean;
  litCapernaum?: boolean;
  markRecallDone?: boolean;
  /** Listener preferences (Road Joys + the Pulse refinement, Nov 30, 2026). */
  soundOff?: boolean;
  pulseOff?: boolean;
}

const KEY = "pilgrims-road-save-v1";

export function loadPilgrimsRoadSave(): PilgrimsRoadSave | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PilgrimsRoadSave;
    if (typeof parsed !== "object" || parsed === null) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePilgrimsRoadSave(save: PilgrimsRoadSave): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* storage unavailable (private mode): the road simply forgets */
  }
}

export function clearPilgrimsRoadSave(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
