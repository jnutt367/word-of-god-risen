"use client";

import { useState } from "react";

interface Props {
  verseText: string;
  reference: string;
  background: string;
}

/**
 * The two image doors on the Verse of the Day page (phase one,
 * Dec 28, 2026): share the verse as the familiar square card, or
 * save it as a Pinterest-shaped pin image (1000×1500) to post by
 * hand — the native tap-kit route, no third party holding the
 * ministry accounts. Both render on canvas from the day's scene
 * art with the real emblem whole, exactly as the reader's share
 * card does, and carry the short truvinetv signpost home.
 */

const SIGNPOST = "truvinetv.vercel.app";

async function renderCard(
  width: number,
  height: number,
  verseText: string,
  reference: string,
  background: string,
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const load = (src: string) =>
    new Promise<HTMLImageElement>((res, rej) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => res(img);
      img.onerror = () => rej(new Error(src));
      img.src = src;
    });

  // Scene art, cover-cropped to the card's shape.
  const bg = await load(background);
  const scale = Math.max(width / bg.width, height / bg.height);
  const bw = bg.width * scale;
  const bh = bg.height * scale;
  ctx.drawImage(bg, (width - bw) / 2, (height - bh) / 2, bw, bh);

  // Readability veil, the share card's own treatment.
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "rgba(8,18,12,0.55)");
  grad.addColorStop(0.5, "rgba(8,18,12,0.35)");
  grad.addColorStop(1, "rgba(8,18,12,0.65)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // The real emblem, whole at its true proportions, clear of edges.
  try {
    const emblem = await load("/images/truvine-emblem.png");
    const ew = Math.round(width * 0.16);
    const eh = Math.round((ew * emblem.height) / emblem.width);
    ctx.drawImage(emblem, width / 2 - ew / 2, Math.round(height * 0.055), ew, eh);
  } catch {
    /* emblem optional on the export; the verse still travels */
  }

  // Verse text, wrapped and centered, shrinking until it fits.
  const trimmed = verseText.trim();
  const opensQuoted = /^["\u201C\u2018]/.test(trimmed);
  const closesQuoted = /["\u201D\u2019]$/.test(trimmed);
  const maxWidth = width - Math.round(width * 0.2);
  const maxLines = height > width ? 14 : 10;
  let fontSize = Math.round(width * 0.06);
  let lines: string[] = [];
  while (fontSize > 34) {
    ctx.font = `italic 400 ${fontSize}px Georgia, serif`;
    lines = [];
    let line = "";
    for (const w of trimmed.split(/\s+/)) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    if (lines.length <= maxLines) break;
    fontSize -= 4;
  }
  ctx.fillStyle = "#fdf6e3";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 18;
  const lineHeight = fontSize * 1.45;
  const blockH = lines.length * lineHeight;
  let y = height / 2 - blockH / 2 + Math.round(height * 0.03);
  ctx.font = `italic 400 ${fontSize}px Georgia, serif`;
  lines.forEach((l, li) => {
    const decorated =
      (li === 0 && !opensQuoted ? "\u201C" : "") +
      l +
      (li === lines.length - 1 && !closesQuoted ? "\u201D" : "");
    ctx.fillText(decorated, width / 2, y);
    y += lineHeight;
  });
  ctx.shadowBlur = 0;

  ctx.font = `700 ${Math.round(width * 0.042)}px Georgia, serif`;
  ctx.fillStyle = "#d4af37";
  ctx.fillText(reference, width / 2, height / 2 + blockH / 2 + Math.round(height * 0.09));

  ctx.font = `400 ${Math.round(width * 0.028)}px Georgia, serif`;
  ctx.fillStyle = "rgba(253,246,227,0.8)";
  ctx.fillText(SIGNPOST, width / 2, height - Math.round(height * 0.05));

  return new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
}

const doorClass =
  "flex min-h-14 items-center justify-center rounded-2xl border border-gold-500/45 bg-vineyard-950/55 px-4 py-3 text-center text-sm font-semibold text-gold-200 backdrop-blur-sm transition-colors hover:bg-gold-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 disabled:opacity-60";

export default function VerseDayShareDoors({ verseText, reference, background }: Props) {
  const [busy, setBusy] = useState<"share" | "pin" | null>(null);
  const slug = reference.replace(/\s+/g, "-");

  async function share() {
    if (busy) return;
    setBusy("share");
    try {
      const blob = await renderCard(1080, 1080, verseText, reference, background);
      if (!blob) return;
      const file = new File([blob], `${slug}-verse-of-the-day.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${reference} — Verse of the Day`,
          text: `${verseText} — ${reference} · Watch free with your family at ${SIGNPOST}`,
        });
      } else {
        download(blob, file.name);
      }
    } catch {
      /* user cancelled or unsupported — stay quiet */
    } finally {
      setBusy(null);
    }
  }

  async function pin() {
    if (busy) return;
    setBusy("pin");
    try {
      const blob = await renderCard(1000, 1500, verseText, reference, background);
      if (blob) download(blob, `${slug}-pinterest-pin.png`);
    } catch {
      /* stay quiet */
    } finally {
      setBusy(null);
    }
  }

  function download(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  return (
    <>
      <button
        type="button"
        onClick={share}
        disabled={busy !== null}
        className={doorClass}
        aria-label={`Share ${reference} as a verse card image`}
      >
        {busy === "share" ? "Preparing…" : "Share the verse card"}
      </button>
      <button
        type="button"
        onClick={pin}
        disabled={busy !== null}
        className={doorClass}
        aria-label={`Save ${reference} as a Pinterest pin image`}
      >
        {busy === "pin" ? "Preparing…" : "Save a Pinterest pin"}
      </button>
    </>
  );
}
