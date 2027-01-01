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
 * Trial bed (Jason's ruling, Dec 10, 2026): while TRIAL_BED below
 * is true, the bed on every page is our own "Amazing Grace" (Gentle
 * V3), and the pulse re-grids to that song — 72 BPM, 3/4, A major —
 * its character (kick, sub, hat ticks, sparse arp) unchanged, its
 * clock married to the tune. Flip the one flag and the crowned bed
 * and its crowned pulse pairing return exactly as crowned.
 * (Dec 13, 2026: Jason moved the trial seat itself to the 1995
 * U.S. Air Force Concert Band + Pipe Band "Amazing Grace" — a
 * public-domain federal recording — with the pulse kept and
 * re-gridded to the band; see the seat constants and USAF_PULSE
 * below. Gentle V3 steps aside, its file kept, and returns to the
 * seat on the documented revert.)
 *
 * The listener's desire governs, exactly as ruled:
 *  - Default OFF. No sound ever starts uninvited; the first start
 *    is the listener's own tap on Sound. A remembered "on" choice
 *    resumes on the listener's first tap anywhere (browsers will
 *    not sound a page nobody has touched yet).
 *  - Sound governs bed + layer together. Pulse governs the layer
 *    alone — off, the bed plays pure and untouched, as mastered.
 *  - A Volume slider (Jason's ruling, Dec 11, 2026) scales bed and
 *    layer together — one listener-chosen level under everything,
 *    ducking included, so the Word's duck is always the same share
 *    of the level the listener picked. At 100% the mix is exactly
 *    the crowned levels; the slider only ever turns them down. The
 *    slider itself lives behind a small speaker toggle in the pill
 *    (Jason's fix, Dec 11, 2026): the pill's idle face is one slim
 *    row in every state, and the slider row opens only while the
 *    listener is using it — a tap on the toggle, a tap anywhere
 *    else, or ~5 idle seconds closes it again. A listener who has
 *    never saved a level starts at 30% (Jason's ruling, Dec 11,
 *    2026 — a gentle first level; the crowned full level is one
 *    drag away at 100%); the stored value, when one exists, is the
 *    slider's position and the applied gain alike — the two are
 *    one state, never two. A ~0.7 s hold on the speaker toggle
 *    opens the slider row too, for thumbs that press instead of
 *    tap; and the first time a listener ever turns Sound on, a
 *    small "Hold for volume" hint rides under the pill for a few
 *    seconds — once per listener, never again.
 *  - All three choices persist on the listener's own device.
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
const VOLUME_KEY = "wogr:house-volume";
const HINT_KEY = "wogr:house-volume-hint";
const BED_URL = "/audio/ambient-channel.mp3";

/* TRIAL BED — the seat, its occupants, and the way back.
 *
 * First occupant (Jason's ruling, Dec 10, 2026: "I like the gentle
 * version 3 — let's replace that for the music bed"; scope, by his
 * word the same night: EVERYWHERE): our own "Amazing Grace"
 * (Gentle V3). While TRIAL_BED is true, every page sounds the
 * trial bed through this same system — same switches, same
 * ducking, same levels — and the pulse re-grids to the bed in the
 * seat (its profile below). The Christmas "Joy to the World" file
 * stays in public/audio/, unselected, if Jason wants it back in
 * a seat.
 *
 * Second occupant (Jason's ruling, Dec 13, 2026: "Let's use the
 * third one — that third one sounds marvelous for the app", and
 * the Pulse stays, adding behind it): the U.S. Air Force Concert
 * Band + Pipe Band "Amazing Grace" (1995; bagpipe soloist SrA
 * John Davis) — a public-domain U.S. federal recording, verified
 * clean end to end (no jet, no rumble). The asset in
 * public/audio/amazing-grace-usaf-1995.mp3 is the whole
 * performance built into a seamless loop of exactly 231 beats
 * (77 bars, 225.100 s): the solo-pipes opening stands intact at
 * the top, the full band swells through the middle, the solo tail
 * decays to silence and breathes back into the opening, and the
 * file is levelled to Gentle V3's own working level (−14.1 LUFS;
 * V3 measures −14.0). Gentle V3's file stays in public/audio/,
 * unselected — it stepped aside; it was not deleted.
 *
 * THE WAY BACK, in order: (1) Gentle V3's seat — set TRIAL_BED_URL
 * back to GENTLE_BED_URL below and the PULSE_PROFILE trial arm
 * back to GENTLE_PULSE; the seat stands exactly as it stood
 * Dec 10–13, 2026. (2) The crowned state — set TRIAL_BED to
 * false; the crowned bed + crowned pulse return everywhere,
 * exactly as crowned Nov 30, 2026 — nothing else moves.
 *
 * ONE EXCEPTION, reserved (Jason's standing ruling, Dec 10, 2026):
 * the birth chapters — Matthew 1–2 and Luke 1–2 (reader routes
 * /book/matthew/0, /book/matthew/1, /book/luke/0, /book/luke/1) —
 * belong to the Silent Night bed he has commissioned for them.
 * Silent Night is not built yet, so nothing is wired today; when a
 * crowned Silent Night is ready, its route check belongs in the
 * bedUrl selection below, AHEAD of this trial selection, so the
 * trial bed never claims those chapters. */
const GENTLE_BED_URL = "/audio/amazing-grace-gentle-v3.mp3";
const USAF_BED_URL = "/audio/amazing-grace-usaf-1995.mp3";
const TRIAL_BED_URL = USAF_BED_URL;
const TRIAL_BED = true;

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

/* The pulse takes its clock from the bed it rides. CROWNED_PULSE is
 * the crowned pairing exactly as shipped Nov 30, 2026 — 79 BPM grid
 * anchored to the bed element's own clock, sub on the 4-beat bar,
 * a C-major arp note every 8 beats at offset 6 — and it governs
 * whenever the crowned bed plays; its numbers are not edited.
 * GENTLE_PULSE marries the same layer character to Gentle V3,
 * measured from the delivered file itself: 72 BPM, 3/4, A major;
 * beat 0 sits at the file's t=0 (the decoded file is exactly
 * 204 beats = 170.000 s, zero offset from its master, and the
 * accompaniment's first authored entrance lands at 13.33 s =
 * beat 16 exactly). The tune opens on a 1-beat pickup, so the
 * downbeats fall on beats 1, 4, 7, … — the sub speaks A1 there,
 * the hats tick the off-beats, and the arp offers an A-major note
 * every 6 beats (two bars) at offset 4. */
type PulseProfile = {
  beat: number;
  barMod: number;
  barAt: number;
  arpMod: number;
  arpAt: number;
  arpNotes: readonly number[];
  subFreq: number;
};
const CROWNED_PULSE: PulseProfile = {
  beat: BED_BEAT,
  barMod: 4,
  barAt: 0,
  arpMod: 8,
  arpAt: 6,
  arpNotes: ARP_NOTES,
  subFreq: 65.41, // C2
};
const GENTLE_PULSE: PulseProfile = {
  beat: 60 / 72,
  barMod: 3,
  barAt: 1,
  arpMod: 6,
  arpAt: 4,
  arpNotes: [220.0, 277.18, 329.63, 440.0, 493.88], // A3 C#4 E4 A4 B4
  subFreq: 55.0, // A1
};
/* USAF_PULSE marries the same layer character to the 1995 Air
 * Force band, measured from the recording itself (Dec 13, 2026):
 * 61.573 BPM, 3/4, B-flat major — the pipes' own key (chroma
 * correlation 0.92+ in every section). The performance is human
 * and breathes: per-beat intervals hold within ~16 ms, but the
 * band leans ahead through the great climax (~100–155 s) and
 * settles back, so no fixed grid can be everywhere at once. The
 * grid is therefore fitted weighted to the exposed solo pipes —
 * the head and the tail, where the pulse is most heard — where it
 * sits within ~0.15 s of the piper's beat; in the climax, where
 * the offset grows toward ~0.5 s, the full band's own drums mask
 * the soft layer. The loop file is built on this grid: a 0.300 s
 * head pad places the performance's tracked beats on the grid
 * beats, the downbeats (strongest bass-drum class, the band
 * section measured) fall on beats 2, 5, 8, …, the sub speaks B♭1
 * there, the hats tick the off-beats, and the arp offers a
 * B♭-major note every 6 beats (two bars) on the second bar's
 * downbeat — the same musical choice GENTLE_PULSE made for the
 * same hymn. The file is exactly 231 beats long, so the grid
 * crosses the loop wrap unbroken. */
const USAF_PULSE: PulseProfile = {
  beat: 60 / 61.5726,
  barMod: 3,
  barAt: 2,
  arpMod: 6,
  arpAt: 5,
  arpNotes: [233.08, 293.66, 349.23, 466.16, 523.25], // Bb3 D4 F4 Bb4 C5
  subFreq: 58.27, // Bb1
};
/* The trial arm follows the seat: USAF_PULSE while the Air Force
 * band holds it. On the documented revert to Gentle V3's seat,
 * this arm returns to GENTLE_PULSE beside TRIAL_BED_URL's return
 * to GENTLE_BED_URL. */
const PULSE_PROFILE: PulseProfile = TRIAL_BED ? USAF_PULSE : CROWNED_PULSE;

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
        volume: number;
        acState: string;
        bedUrl: string;
        pulseBpm: number;
      };
    };
  }
}

export default function HouseSound() {
  const pathname = usePathname();
  const suppressed = !!pathname?.startsWith("/pilgrims-road"); // /tv carries House Sound too (Jason, Dec 28, 2026: Jesus TV gets the main-site music); it ducks while a TV film plays via wogr:tv-playing.
  // Bed selection. (Reserved, per the ruling noted at TRIAL_BED:
  // the birth-chapter routes — /book/matthew/0, /book/matthew/1,
  // /book/luke/0, /book/luke/1 — get their Silent Night check HERE,
  // ahead of the trial selection, when that bed is crowned + wired.)
  const bedUrl = TRIAL_BED ? TRIAL_BED_URL : BED_URL;

  const [soundOn, setSoundOn] = useState(false);
  const [pulseOn, setPulseOn] = useState(true);
  const [volume, setVolume] = useState(30);
  const [volOpen, setVolOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [busDuck, setBusDuck] = useState(false);
  const [domDuck, setDomDuck] = useState(false);
  const [tvDuck, setTvDuck] = useState(false);
  useEffect(() => { const on = (e: Event) => setTvDuck(!!(e as CustomEvent).detail); window.addEventListener("wogr:tv-playing", on); return () => window.removeEventListener("wogr:tv-playing", on); }, []);
  const ducked = busDuck || domDuck || tvDuck;
  const tvSilenceRef = useRef(false);
  useEffect(() => { tvSilenceRef.current = tvDuck; }, [tvDuck]);

  const bedRef = useRef<HTMLAudioElement | null>(null);
  const acRef = useRef<AudioContext | null>(null);
  const layerGainRef = useRef<GainNode | null>(null);
  const noiseRef = useRef<AudioBuffer | null>(null);
  const layerBeatRef = useRef(-1);
  const intervalsRef = useRef<ReturnType<typeof setInterval>[]>([]);
  const armedRef = useRef<(() => void) | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const volTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const volPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const volLongPressedRef = useRef(false);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mirrors the engine reads every tick (refs, so the 100 ms mix
  // loop never waits on a render). Synced after every render.
  const wantedRef = useRef(false);
  const pulseRef = useRef(true);
  const duckedRef = useRef(false);
  const volumeRef = useRef(0.3);
  const bedUrlRef = useRef(bedUrl);
  useEffect(() => {
    wantedRef.current = soundOn && !suppressed;
    pulseRef.current = pulseOn;
    duckedRef.current = ducked;
    volumeRef.current = volume / 100;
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
    const P = PULSE_PROFILE;
    const base = Math.floor(bed.currentTime / P.beat);
    if (base < layerBeatRef.current - 4) layerBeatRef.current = base - 1; // bed looped; re-anchor
    const ahead = ac.currentTime + 0.3;
    for (let k = 0; k < 8; k++) {
      const idx = base + k;
      if (idx <= layerBeatRef.current) continue;
      const when = ac.currentTime + (idx * P.beat - bed.currentTime);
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
      // sub pulse — the bar's first beat only, the profile's root
      if (idx % P.barMod === P.barAt) {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "sine";
        o.frequency.value = P.subFreq;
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
        envGain(g, when + P.beat / 2, 0.1, 0.05);
        s.connect(f);
        f.connect(g);
        g.connect(layerGain);
        s.start(when + P.beat / 2);
        s.stop(when + P.beat / 2 + 0.09);
      }
      // the gated arpeggio — sparse, one note per arp cycle
      if (idx % P.arpMod === P.arpAt) {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = "triangle";
        o.frequency.value =
          P.arpNotes[Math.floor(idx / P.arpMod) % P.arpNotes.length];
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
    const vol = volumeRef.current;
    /* One sound only (Jason, Jan 1, 2027): a Jesus TV film
       shuts House Sound fully off, not merely ducked. It
       returns by itself when the film closes/pauses signal
       clears, if the listener had it on. */
    const bedT = !wanted || tvSilenceRef.current
      ? 0
      : (duckedRef.current ? BED_DUCKED : BED_FULL) * vol;
    const layT = !wanted || !pulseRef.current || tvSilenceRef.current
      ? 0
      : (duckedRef.current ? LAYER_DUCKED : LAYER_FULL) * vol;
    if (bed && !bed.paused) {
      bed.volume = tvSilenceRef.current ? 0 : bed.volume + (bedT - bed.volume) * Math.min(1, 0.1 * 2.5);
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
    let vol = 30;
    try {
      sound = localStorage.getItem(SOUND_KEY) === "on";
      pulse = localStorage.getItem(PULSE_KEY) !== "off";
      // A missing key must mean "never chosen" — the 30% default a
      // new listener starts at — never 0: Number(null) is 0, which
      // once silently stood a listener who had never touched the
      // slider at 0%. A saved level, when one exists, always wins.
      const rawVol = localStorage.getItem(VOLUME_KEY);
      if (rawVol !== null) {
        const storedVol = Number(rawVol);
        if (Number.isFinite(storedVol) && storedVol >= 0 && storedVol <= 100) {
          vol = storedVol;
        }
      }
    } catch {
      /* storage unavailable: defaults stand */
    }
    setVolume(vol);
    volumeRef.current = vol / 100;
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

  /* ---------------- the bed follows the selection ------------------
     The bed element lives for the whole visit; if the selected bed
     ever differs by route (today the trial bed is the same on every
     page; the reserved Silent Night birth-chapter routes will make
     it differ again), swap the element's source to the page's own
     bed, keeping its volume and play state — the mix tick above
     keeps governing it exactly as before. */

  useEffect(() => {
    const bed = bedRef.current;
    if (!bed || bed.getAttribute("src") === bedUrl) return;
    const wasPlaying = !bed.paused;
    bed.src = bedUrl;
    if (wasPlaying) bed.play().catch(() => armGestureStart());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bedUrl]);

  /* ---------------- the volume row's brief visit --------------------
     The slider row is an overlay errand, never a resident: while it
     is open, a tap anywhere outside the pill closes it, and ~5
     seconds without a touch inside the pill closes it too (any
     touch inside — a drag of the slider included — restarts the
     clock; see the controls below). The pill is fixed, so opening
     or closing the row never moves the page under it. */

  const clearVolTimer = () => {
    if (volTimerRef.current) {
      clearTimeout(volTimerRef.current);
      volTimerRef.current = null;
    }
  };

  const armVolTimer = () => {
    clearVolTimer();
    volTimerRef.current = setTimeout(() => setVolOpen(false), 5000);
  };

  useEffect(() => {
    if (!volOpen) return;
    armVolTimer();
    const onDown = (e: PointerEvent) => {
      if (pillRef.current && !pillRef.current.contains(e.target as Node)) {
        setVolOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      clearVolTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [volOpen]);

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
        volume,
        acState: acRef.current?.state ?? "none",
        bedUrl: bedUrlRef.current,
        pulseBpm: Math.round(60 / PULSE_PROFILE.beat),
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
    if (next) {
      // The first-run hint: the first time this listener ever turns
      // Sound on, show "Hold for volume" under the pill for a few
      // seconds — and mark it seen in the same breath, so it can
      // never show again. If storage cannot be read, treat the hint
      // as seen: better silent than nagging.
      let hintSeen = true;
      try {
        hintSeen = localStorage.getItem(HINT_KEY) === "seen";
        if (!hintSeen) localStorage.setItem(HINT_KEY, "seen");
      } catch {
        /* storage unavailable: the hint stays home */
      }
      if (!hintSeen) {
        setShowHint(true);
        if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
        hintTimerRef.current = setTimeout(() => setShowHint(false), 4000);
      }
      startAudio();
    } else {
      setVolOpen(false);
      stopAudio();
    }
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

  const changeVolume = (next: number) => {
    setVolume(next);
    volumeRef.current = next / 100;
    armVolTimer(); // a drag is a touch — the row stays while it is used
    try {
      localStorage.setItem(VOLUME_KEY, String(next));
    } catch {
      /* the choice lives for this visit only */
    }
  };

  /* The speaker toggle takes a tap or a hold alike. The tap
   * toggles the row, exactly as shipped; a ~0.7 s hold opens it —
   * and the click that trails the hold is swallowed, so the row
   * the hold just opened is not instantly toggled shut by its own
   * release. */
  const clearVolPress = () => {
    if (volPressTimerRef.current) {
      clearTimeout(volPressTimerRef.current);
      volPressTimerRef.current = null;
    }
  };

  const onVolPointerDown = () => {
    volLongPressedRef.current = false;
    clearVolPress();
    volPressTimerRef.current = setTimeout(() => {
      volPressTimerRef.current = null;
      volLongPressedRef.current = true;
      setVolOpen(true);
    }, 700);
  };

  const toggleVolumeRow = () => {
    if (volLongPressedRef.current) {
      volLongPressedRef.current = false;
      return;
    }
    setVolOpen((open) => !open);
  };

  if (suppressed) return null;

  const btn =
    "min-h-[36px] rounded-full px-3 text-[13px] font-semibold transition-colors";
  const onCls = "bg-gold-500 text-vineyard-950 hover:bg-gold-400";
  const offCls = "text-sage-300 hover:bg-vineyard-800 hover:text-gold-300";

  return (
    <div
      ref={pillRef}
      className={`fixed right-3 z-40 sm:right-4 ${pathname?.startsWith("/tv") ? "bottom-4 sm:bottom-auto sm:top-[4.5rem]" : "top-[4.5rem]"}`}
      role="group"
      aria-label="House sound — the music bed and its pulse"
      onPointerDown={() => {
        if (volOpen) armVolTimer();
      }}
    >
      <div
        className={`flex flex-col gap-1 border border-gold-500/30 bg-vineyard-950/90 p-1 shadow-lg shadow-black/30 backdrop-blur ${
          volOpen ? "rounded-3xl" : "rounded-full"
        }`}
      >
        <div className="flex items-center gap-1">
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
          <button
            type="button"
            aria-label="Volume"
            aria-expanded={volOpen}
            aria-controls="house-volume-row"
            onClick={toggleVolumeRow}
            onPointerDown={onVolPointerDown}
            onPointerUp={clearVolPress}
            onPointerLeave={clearVolPress}
            onPointerCancel={clearVolPress}
            onContextMenu={(e) => e.preventDefault()}
            className={`${btn} px-2.5 ${volOpen ? onCls : offCls}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M18.4 5.6a9 9 0 0 1 0 12.8" />
            </svg>
          </button>
        </div>
        {volOpen && (
          <div
            id="house-volume-row"
            className="flex items-center gap-2 px-3 pb-1.5 pt-0.5"
          >
            <label
              htmlFor="house-volume"
              className="text-[12px] font-semibold text-sage-300"
            >
              Volume
            </label>
            <input
              id="house-volume"
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              aria-label="Volume — the music bed and its pulse together"
              onChange={(e) => changeVolume(Number(e.target.value))}
              className="h-6 w-32 accent-gold-500 sm:w-40"
            />
            <span className="min-w-9 text-right text-[12px] font-semibold text-gold-300">
              {volume}%
            </span>
          </div>
        )}
      </div>
      {showHint && (
        <div
          aria-hidden="true"
          className="mt-1 rounded-full border border-gold-500/30 bg-vineyard-950/90 px-2.5 py-1 text-right text-[11px] font-semibold text-gold-300 shadow-lg shadow-black/30 backdrop-blur"
        >
          Hold for volume
        </div>
      )}
    </div>
  );
}
