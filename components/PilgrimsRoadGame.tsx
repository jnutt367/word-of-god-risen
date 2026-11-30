"use client";

/**
 * The Pilgrim's Road — game shell (Luke 2 + Mark 1 quests).
 *
 * The engine itself is a dependency-free canvas script served from
 * /pilgrims-road/game.js (the same build as the standalone preview). This
 * component provides the audited app routes around it:
 *  - chapter audio resolved live from /audio-manifest.json (keys "luke:2"
 *    and "mark:1" — both served files passed the voice gate: ASR against the
 *    app's WEB text + waveform correlation against the local Teddy masters;
 *    Mark 1: served ratio 0.9971, served-vs-master 0.9994, correlation 0.98030),
 *  - the reader deep links /book/luke/1 and /book/mark/0,
 *  - save state through lib/pilgrims-road-state.ts (window.PRState).
 * It is NOT yet linked into navigation beyond the footer, and the route is
 * staged for review — see ~/workspace/pilgrimage-game/PROTOTYPE-PLAN.md.
 */
import { useEffect } from "react";
import {
  loadPilgrimsRoadSave,
  savePilgrimsRoadSave,
  clearPilgrimsRoadSave,
  type PilgrimsRoadSave,
} from "@/lib/pilgrims-road-state";

declare global {
  interface Window {
    PRState?: {
      load: () => PilgrimsRoadSave | null;
      save: (s: PilgrimsRoadSave) => void;
      clear: () => void;
    };
    PR_CONFIG?: {
      audioUrl?: string;
      readerUrl?: string;
      markAudioUrl?: string;
      markReaderUrl?: string;
    };
    PR_ASSET_BASE?: string;
    __prBooted?: boolean;
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("failed to load " + src));
    document.body.appendChild(s);
  });
}

export default function PilgrimsRoadGame() {
  useEffect(() => {
    if (window.__prBooted) return;
    window.__prBooted = true;
    window.PRState = {
      load: loadPilgrimsRoadSave,
      save: savePilgrimsRoadSave,
      clear: clearPilgrimsRoadSave,
    };
    window.PR_ASSET_BASE = "/pilgrims-road/assets/";
    (async () => {
      try {
        const res = await fetch("/audio-manifest.json");
        const manifest = (await res.json()) as Record<string, string>;
        window.PR_CONFIG = {
          audioUrl: manifest["luke:2"] ?? "",
          readerUrl: "/book/luke/1",
          markAudioUrl: manifest["mark:1"] ?? "",
          markReaderUrl: "/book/mark/0",
        };
      } catch {
        /* the engine falls back to its built-in audited defaults */
      }
      await loadScript("/pilgrims-road/texts.js");
      const verseEl = document.getElementById("opening-verse");
      const texts = (window as unknown as { PR_TEXTS?: { opening_luke15_7: string } }).PR_TEXTS;
      if (verseEl && texts) verseEl.textContent = "\u201C" + texts.opening_luke15_7 + "\u201D";
      await loadScript("/pilgrims-road/game.js");
    })();
  }, []);

  return (
    <div id="wrap">
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/pilgrims-road/game.css" />
      <div id="stage">
        <canvas id="game" width={960} height={640}></canvas>

        <div id="hud">
          <div id="objective">Road: Begin the road south.</div>
          <div id="hud-right">
            <div id="hud-btns">
              <button className="hbtn" id="btn-pray">Pray</button>
              <button className="hbtn" id="btn-case">Scroll Case</button>
              <button className="hbtn" id="btn-map">Map</button>
              <button className="hbtn" id="btn-sound">Sound: On</button>
              <button className="hbtn" id="btn-pulse">Pulse: On</button>
            </div>
            <div id="status"></div>
          </div>
        </div>

        <div id="toast"></div>
        <div id="fade"></div>

        <div id="dlg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img id="dlg-portrait" alt="Grandpa Teddy" />
          <div id="dlg-main">
            <div id="dlg-who"></div>
            <div id="dlg-text"></div>
            <div id="dlg-choices"></div>
            <div id="dlg-next">{"\u25BC"}</div>
          </div>
        </div>

        <div id="touch">
          <div id="dpad">
            <button className="up" id="tp-up">{"\u25B2"}</button>
            <button className="left" id="tp-left">{"\u25C0"}</button>
            <button className="right" id="tp-right">{"\u25B6"}</button>
            <button className="down" id="tp-down">{"\u25BC"}</button>
          </div>
          <div id="abtns">
            <button className="run" id="tp-run">RUN</button>
            <button className="sing" id="tp-sing">{"\u266A"}</button>
            <button className="act" id="tp-act">TALK</button>
          </div>
        </div>

        <div id="title" className="overlay show">
          <div className="shade"></div>
          <h1>THE PILGRIM&rsquo;S ROAD</h1>
          <h2>Four roads, one ending &mdash; two stand open: Mark &amp; Luke</h2>
          <p className="tip">Tip: turn your phone sideways for the wide road.</p>
          <button className="bigbtn" id="begin-btn">Begin the road</button>
          <button className="smallbtn" id="new-journey" style={{ display: "none" }}>
            Start a new journey
          </button>
        </div>

        <div id="opening" className="overlay">
          <div
            style={{
              width: 9, height: 9, borderRadius: "50%", background: "#ffe9b0",
              boxShadow: "0 0 26px 10px rgba(255,233,176,.55)", marginBottom: 30,
            }}
          ></div>
          <div className="verse" id="opening-verse"></div>
          <div className="ref">LUKE 15:7 &mdash; THE WORD, BEFORE THE ROAD</div>
          <div className="note">
            Before the Traveler takes one step, one light is already lit &mdash; lit by God, not by
            the player. The seeking never starts with the created thing, but the Creator.
          </div>
          <button className="bigbtn" id="opening-btn">Come to the gate</button>
        </div>

        <div id="chapter" className="overlay">
          <h2 id="chapter-title">Luke 2</h2>
          <div className="sub">
            World English Bible &mdash; the Word of God Risen text, the same chapter the app reads
            and hears.
          </div>
          <div id="chapter-text" tabIndex={0}></div>
          <div id="chapter-state"></div>
          <div id="chapter-bar">
            <button className="hbtn" id="hear-btn">Hear Luke 2</button>
            <a className="hbtn" id="reader-link" href="/book/luke/1" target="_blank" rel="noopener" style={{ textDecoration: "none" }}>
              Open in the Word of God Risen reader
            </a>
            <button className="hbtn" id="chapter-close">Close the chapter</button>
          </div>
          <audio id="chapter-audio" preload="none"></audio>
        </div>

        <div id="map" className="overlay panel">
          <h2 id="map-title">The Roads &mdash; Four Roads, One Ending</h2>
          <canvas id="mapcanvas" width={480} height={410}></canvas>
          <div id="road-btns">
            <button className="hbtn" id="road-mark">Walk the Mark road</button>
            <button className="hbtn" id="road-luke">Walk the Luke road</button>
            <button className="hbtn" id="road-matthew">Matthew &mdash; not yet open</button>
            <button className="hbtn" id="road-john">John &mdash; not yet open</button>
          </div>
          <button className="smallbtn" id="map-close">Back to the road</button>
        </div>

        <div id="menu" className="overlay panel">
          <h2>The Scroll Case</h2>
          <div className="body">
            <div id="journal-body"></div>
            <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 8 }}>
              <button className="hbtn" id="menu-chapter-luke">Open Luke 2</button>
              <button className="hbtn" id="menu-chapter-mark">Open Mark 1</button>
              <button className="hbtn" id="menu-pray-btn">Pray</button>
              <button className="hbtn" id="menu-map-btn">The Roads</button>
              <button className="hbtn" id="menu-close">Close the case</button>
            </div>
          </div>
        </div>

        <div id="prayer" className="overlay">
          <div className="card">
            <div className="verse" id="prayer-verse"></div>
            <div className="ref" id="prayer-ref"></div>
          </div>
        </div>

        <div id="singline">
          <div className="verse" id="singline-text"></div>
          <div className="ref" id="singline-ref"></div>
        </div>

        <div id="sky" className="overlay">
          <canvas id="skycanvas" width={480} height={410}></canvas>
          <div className="verse" id="sky-verse"></div>
          <div className="ref">PSALM 19:1</div>
          <div className="note">
            Teddy &mdash; narration: &ldquo;He counts those stars the way He counts His sheep,
            traveler &mdash; by name, and not one missing.&rdquo;
          </div>
          <div className="note dim">Tap to return to the fire.</div>
        </div>

        <div id="glory" className="overlay">
          <canvas id="glorycanvas" width={480} height={360}></canvas>
          <div className="note dim">The scene plays whole &mdash; tap to return to the road.</div>
        </div>

        <div id="end" className="overlay">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="emblem" src="/pilgrims-road/assets/emblem.png" alt="TruVINE emblem" />
          <h2 id="end-title">Quest Complete &mdash; The Road to Bethlehem</h2>
          <p id="end-text">
            Bethlehem is lit on the map, and Luke 2 rests in your scroll case. The road goes on from
            here &mdash; but for today, traveler, you may simply walk it and be glad.
          </p>
          <button className="bigbtn" id="end-walk">Keep walking</button>
          <button className="smallbtn" id="end-map">See the Roads</button>
          <button className="smallbtn" id="end-journal">Open the scroll case</button>
        </div>

        <audio id="sig" src="/pilgrims-road/assets/signature.mp3" preload="auto"></audio>
        <audio id="bed" preload="metadata" loop></audio>
      </div>
    </div>
  );
}
