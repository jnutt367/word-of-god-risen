"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { onNarrationChange } from "@/lib/narration-bus";

/**
 * House Sound — the house bed, with its pulse, for the whole app
 * (Jason's ruling, Nov 30, 2026: "I WANT the beat to be in the word
 * of god risen also" — "The pulse and music should be able to be
 * heard as they desire under scripture even.")
 *
 * The bed is the app's own music bed, untouched and looped — the
 * same file the chapter player already calls "one bed across app +
 * channel" (/audio/ambient-channel.mp3, the master's bytes, md5
 * 30e6934d…). The pulse is a live WebAudio layer under it, ported
 * from The Pilgrim's Road (public/pilgrims-road/game.js), where this
 * exact design was crowned and playtested: the bed measures 79 BPM
 * in C major, so the layer's grid is 79 BPM anchored to the bed
 * element's own clock, and its sparse arpeggio speaks only C-major
 * notes (soft kick, hat ticks, sub pulse).
 *
 * The listener's desire governs, exactly as ruled:
 *  - Default OFF. No sound ever starts uninvited; the first start
 *    is the listener's own tap on Sound. A remembered "on" choice
 *    resumes on the listener's first tap anywhere (browsers will
 *    not sound a page nobody has touched yet).
 *  - Sound governs bed + layer together. Pulse governs the layer
 *    alone — off, the bed plays pure and untouched, as mastered.
 *  - Both choices persist on the listener's own device.
 *  - Under Scripture the mix ducks (bed ~0.30, layer ~0.08) so the
 *    Word stays intelligible and foremost, and rises again when the
 *    reading ends. The signal comes from lib/narration-bus.ts (the
 *    reader's ListenButton announces itself, MP3 and device-voice
 *    alike) plus every media element living in the document
 *    (ParableAudio and friends), heard in the capture phase.
 *  - On /pilgrims-road the game runs its own crowned sound; House
 *    Sound stands down there entirely — no double audio, no control.
 *
 * Chapter audio files are never touched, re-hosted, or re-timed by
 * any of this; narration plays exactly as it always has.
 */

const SOUND_KEY = "wogr:house-sound";
const PULSE_KEY = "wogr:house-pulse";
const BED_URL = "/audio/ambient-channel.mp3";

/* Christmas season (Jason's word, Dec 10, 2026): the HOME page alone
 * sounds a gentle "Joy to the World" through this same system — same
 * switches, same pulse, same ducking; only the bed's tune changes,
 * and only on the landing page. Every other page keeps the crowned
 * bed above, untouched. To restore the crowned bed on the home page
 * too (January), set SEASONAL_HOME_BED to false — nothing else moves. */
const SEASONAL_BED_URL = "/audio/joy-to-the-world.mp3";
const SEASONAL_HOME_BED = true;

/* The game's measured grid and proven mix levels (game.js mixTick):
   full bed 0.9 / layer 0.30; ducked bed 0.35 there — here bed 0.30
   under the spoken Word, layer 0.08, per the ruling's own numbers. */
const BED_BPM = 79;
const BED_BEAT = 60 / BED_BPM;
const BED_FULL = 0.9;
const LAYER_FULL = 0.3;
const BED_DUCKED = 0.3;
const LAYER_DUCKED = 0.08;
const ARP_NOTES = [261.63, 329.63, 392.0, 493.88, 587.33]; // C4 E4 G4 B4 D5

declare global {
  interface Window {
    /** Playtest/diagnostic read of the live mix (same pattern as
     *  the game's window.PilgrimsRoad state read). */
    __houseSound?: {
      getState: () => {
        soundOn: boolean;
        pulseOn: boolean;
        ducked: boolean;
        suppressed: boolean;
        bedPlaying: boolean;
        bedVolume: number;
        layerGain: number;
        acState: string;
      };
    };
  }
}

export default function HouseSound() {
  const pathname = usePathname();
  const suppressed = !!pathname?.startsWith("/pilgrims-road");
  const bedUrl =
    SEASONAL_HOME_BED && pathname === "/" ? SEASONAL_BED_URL : BED_URL;

  const [soundOn, setSoundOn] = useState(false);
  const [pulseOn, setPulseOn] = useState(true);
  const [busDuck, setBusDuck] = useState(false);
  const [domDuck, setDomDuck] = useState(false);
  const ducked = busDuck || domDuck;

  const bedRef = useRef<HTMLAudioElement | null>(null);
  const acRef = useRef<AudioContext | null>(null);
  const layerGainRef = useRef<GainNode | null>(null);
  const noiseRef = useRef<AudioBuffer | null>(null);
  const layerBeatRef = useRef(-1);
  const intervalsRef = useRef<ReturnType<typeof setInterval>[]>([]);
  const armedRef = useRef<(() => void) | null>(null);

  // Mirrors the engine reads every tick (refs, so the 100 ms mix
  // loop never waits on a render). Synced after every render.
  const wantedRef = useRef(false);
  const pulseRef = useRef(true);
  const duckedRef = useRef(false);
  const bedUrlRef = useRef(bedUrl);
  useEffect(() => {
    wantedRef.current = soundOn && !suppressed;
    pulseRef.current = pulseOn;
    duckedRef.current = ducked;
    bedUrlRef.current = bedUrl;
  });

  /* ---------------- the layer (ported from game.js) ---------------- */

  const envGain = (g: GainNode, t: number, peak: number, dur: number) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  };

  const layerSchedule = () => {
    const ac = acRef.current;
    const layerGain = layerGainRef.current;
    const bed = bedRef.current;
    if (!ac || !layerGain || !bed || bed.paused) return;
    const base = Math.floor(bed.currentTime / BED_BEAT);
    if (base < layerBeatRef.current - 4) layerBeatRef.current = base - 1; // bed looped; re-anchor
    const ahead = ac.currentTime + 0.3;
    for (let k = 0; k < 8; k++) {
      const idx = base + k;
      if (idx <= layerBeatRef.current) continue;
      const when = ac.currentTime + (idx * BED_BEAT - bed.currentTime);
      if (when > ahead) break;
      layerBeatRef.current = idx;
      if (when < ac.currentTime - 0.05) continue;
      // kick
      {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(120, when);
        o.frequency.exponentialRampToValueAtTime(42, when + 0.1);
        envGain(g, when, 0.5, 0.15);
        o.connect(g);
        g.connect(layerGain);
        o.start(when);
        o.stop(when + 0.22);
      }
      // sub pulse — the bar's first beat only, C2
      if (idx % 4 === 0) {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "sine";
        o.frequency.value = 65.41;
        envGain(g, when, 0.34, 0.42);
        o.connect(g);
        g.connect(layerGain);
        o.start(when);
        o.stop(when + 0.5);
      }
      // hat tick on the off-beat
      if (noiseRef.current) {
        const s = ac.createBufferSource();
        s.buffer = noiseRef.current;
        const f = ac.createBiquadFilter();
        f.type = "highpass";
        f.frequency.value = 6500;
        const g = ac.createGain();
        envGain(g, when + BED_BEAT / 2, 0.1, 0.05);
        s.connect(f);
        f.connect(g);
        g.connect(layerGain);
        s.start(when + BED_BEAT / 2);
        s.stop(when + BED_BEAT / 2 + 0.09);
      }
      // the gated C-major arpeggio — sparse, one note every 8 beats
      if (idx % 8 === 6) {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "triangle";
        o.frequency.value =
          ARP_NOTES[Math.floor(idx / 8) % ARP_NOTES.length];
        envGain(g, when, 0.085, 0.5);
        o.connect(g);
        g.connect(layerGain);
        o.start(when);
        o.stop(when + 0.6);
      }
    }
  };

  /* ---------------- engine life cycle ---------------- */

  /** The mix, recomputed every 100 ms — the game's mixTick, ported:
   *  bed volume eased toward its target, layer gain ramped with the
   *  game's own time constant, so moves are smooth and click-free. */
  const mixTick = () => {
    const bed = bedRef.current;
    const ac = acRef.current;
    const layerGain = layerGainRef.current;
    const wanted = wantedRef.current;
    const bedT = !wanted ? 0 : duckedRef.current ? BED_DUCKED : BED_FULL;
    const layT = !wanted || !pulseRef.current
      ? 0
      : duckedRef.current
        ? LAYER_DUCKED
        : LAYER_FULL;
    if (bed && !bed.paused) {
      bed.volume += (bedT - bed.volume) * Math.min(1, 0.1 * 2.5);
    }
    if (layerGain && ac) {
      layerGain.gain.setTargetAtTime(layT, ac.currentTime, 0.25);
    }
  };

  const ensureEngine = () => {
    if (!bedRef.current) {
      const bed = new Audio(bedUrlRef.current);
      bed.loop = true;
      bed.preload = "auto";
      bed.volume = 0; // the mix tick fades it in — never a blast
      bedRef.current = bed;
    }
    if (!acRef.current) {
      try {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AC) return; // no WebAudio: the bed alone, which is the house sound anyway
        const ac = new AC();
        const layerGain = ac.createGain();
        layerGain.gain.value = 0;
        layerGain.connect(ac.destination);
        const noise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.1), ac.sampleRate);
        const nd = noise.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        acRef.current = ac;
        layerGainRef.current = layerGain;
        noiseRef.current = noise;
        intervalsRef.current.push(setInterval(layerSchedule, 110));
        intervalsRef.current.push(setInterval(mixTick, 100));
      } catch {
        /* WebAudio unavailable — the bed carries the sound alone */
      }
    }
  };

  const disarm = () => {
    if (armedRef.current) {
      armedRef.current();
      armedRef.current = null;
    }
  };

  /** A remembered "on" the browser won't yet sound (no gesture has
   *  touched the page): start on the listener's first tap or key. */
  const armGestureStart = () => {
    if (armedRef.current) return;
    const go = () => {
      disarm();
      if (wantedRef.current) startAudio();
    };
    window.addEventListener("pointerdown", go);
    window.addEventListener("keydown", go);
    armedRef.current = () => {
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("keydown", go);
    };
  };

  const startAudio = () => {
    ensureEngine();
    const ac = acRef.current;
    if (ac && ac.state === "suspended") ac.resume().catch(() => {});
    const bed = bedRef.current;
    if (bed && bed.paused) {
      bed.play().catch(() => armGestureStart());
    }
  };

  const stopAudio = () => {
    disarm();
    try {
      bedRef.current?.pause();
    } catch {
      /* nothing to stop */
    }
    const ac = acRef.current;
    if (ac && ac.state === "running") ac.suspend().catch(() => {});
  };

  /* ---------------- prefs: load once, persist on change ---------------- */

  // First render matches the server (defaults); the listener's own
  // stored choices apply immediately after — the same pattern the
  // chapter player's prefs use (ListenButton's ambient/voice keys).
  /* eslint-disable react-hooks/set-state-in-effect -- persisted
     listener prefs: defaults must render first (server-identical),
     then the stored choice applies; no other trigger exists. */
  useEffect(() => {
    let sound = false;
    let pulse = true;
    try {
      sound = localStorage.getItem(SOUND_KEY) === "on";
      pulse = localStorage.getItem(PULSE_KEY) !== "off";
    } catch {
      /* storage unavailable: defaults stand */
    }
    setPulseOn(pulse);
    if (sound) {
      setSoundOn(true);
      // The choice is remembered; the sounding of it waits for the
      // listener's first touch if the browser insists (startAudio
      // arms exactly that when play() is refused).
      startAudio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  /* ---------------- ducking signals ---------------- */

  useEffect(() => onNarrationChange(setBusDuck), []);

  useEffect(() => {
    const playing = new Set<HTMLMediaElement>();
    const sync = () => setDomDuck(playing.size > 0);
    const onPlay = (e: Event) => {
      const el = e.target as HTMLMediaElement | null;
      if (!el || el === bedRef.current) return;
      playing.add(el);
      sync();
    };
    const onStop = (e: Event) => {
      const el = e.target as HTMLMediaElement | null;
      if (el && playing.delete(el)) sync();
    };
    // Capture phase: media events do not bubble, but they pass
    // through capture on their way to elements in the document —
    // ParableAudio's <audio controls> and any future in-page player.
    document.addEventListener("play", onPlay, true);
    document.addEventListener("pause", onStop, true);
    document.addEventListener("ended", onStop, true);
    return () => {
      document.removeEventListener("play", onPlay, true);
      document.removeEventListener("pause", onStop, true);
      document.removeEventListener("ended", onStop, true);
    };
  }, []);

  /* ---------------- route suppression (the game's own sound) -------- */

  useEffect(() => {
    if (suppressed) {
      try {
        bedRef.current?.pause();
      } catch {
        /* nothing sounding */
      }
    } else if (soundOn) {
      startAudio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suppressed]);

  /* ---------------- seasonal bed follows the route ------------------
     The bed element lives for the whole visit; when the listener
     crosses between the home page and the rest of the app, swap the
     bed's source to the page's own bed (seasonal on home, crowned
     elsewhere), keeping the element's volume and play state — the
     mix tick above keeps governing it exactly as before. */

  useEffect(() => {
    const bed = bedRef.current;
    if (!bed || bed.getAttribute("src") === bedUrl) return;
    const wasPlaying = !bed.paused;
    bed.src = bedUrl;
    if (wasPlaying) bed.play().catch(() => armGestureStart());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bedUrl]);

  /* ---------------- diagnostics for the playtest -------------------- */

  useEffect(() => {
    window.__houseSound = {
      getState: () => ({
        soundOn,
        pulseOn,
        ducked,
        suppressed,
        bedPlaying: !!bedRef.current && !bedRef.current.paused,
        bedVolume: bedRef.current?.volume ?? 0,
        layerGain: layerGainRef.current?.gain.value ?? 0,
        acState: acRef.current?.state ?? "none",
      }),
    };
  });

  /* ---------------- teardown -----------------------------------------
     This component is mounted once in the root layout and never
     unmounts in practice. The engine is created from listener
     gestures (not from an effect), so teardown deliberately does
     NOT close the AudioContext or clear the scheduler intervals —
     a React dev-mode remount would otherwise strand a dead engine
     behind live refs. Unmount, if it ever came, should simply fall
     silent. */

  useEffect(() => {
    return () => {
      disarm();
      try {
        bedRef.current?.pause();
      } catch {
        /* nothing sounding */
      }
    };
  }, []);

  /* ---------------- controls ---------------- */

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    try {
      localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {
      /* the choice lives for this visit only */
    }
    // Let the chapter player's own ambient bed step aside (ListenButton).
    try {
      window.dispatchEvent(new Event("wogr:house-sound"));
    } catch {
      /* ignore */
    }
    if (next) startAudio();
    else stopAudio();
  };

  const togglePulse = () => {
    const next = !pulseOn;
    setPulseOn(next);
    try {
      localStorage.setItem(PULSE_KEY, next ? "on" : "off");
    } catch {
      /* the choice lives for this visit only */
    }
  };

  if (suppressed) return null;

  const btn =
    "min-h-[36px] rounded-full px-3 text-[13px] font-semibold transition-colors";
  const onCls = "bg-gold-500 text-vineyard-950 hover:bg-gold-400";
  const offCls = "text-sage-300 hover:bg-vineyard-800 hover:text-gold-300";

  return (
    <div
      className="fixed right-3 top-[4.5rem] z-40 sm:right-4"
      role="group"
      aria-label="House sound — the music bed and its pulse"
    >
      <div className="flex items-center gap-1 rounded-full border border-gold-500/30 bg-vineyard-950/90 p-1 shadow-lg shadow-black/30 backdrop-blur">
        <button
          type="button"
          aria-pressed={soundOn}
          aria-label="Sound — the house music bed"
          onClick={toggleSound}
          className={`${btn} ${soundOn ? onCls : offCls}`}
        >
          Sound: {soundOn ? "On" : "Off"}
        </button>
        <button
          type="button"
          aria-pressed={pulseOn}
          aria-label="Pulse — the light beat under the bed"
          onClick={togglePulse}
          className={`${btn} ${pulseOn ? onCls : offCls}`}
        >
          Pulse: {pulseOn ? "On" : "Off"}
        </button>
      </div>
    </div>
  );
}
