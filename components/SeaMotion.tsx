"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The sea in motion beyond the disc (Dec 4, 2026 — Jason: "I
 * think America's map water should move too and maybe even the
 * legend"). The disc's sea has moved all day (components/
 * SeaDisc.tsx); the US closer-look panel and the legend strip
 * still wore stills of the same water. They move now — the
 * same loop, cropped in panel space and strip space exactly
 * as their stills were cropped from the disc's frame (see
 * lib/sea-assets.ts) — under the same discipline as the disc:
 *
 *   - the still stands first: it is the poster, the
 *     reduced-motion sea, and the fallback if the video
 *     cannot play, so no surface ever renders blank;
 *   - motion mounts only for readers who have not asked the
 *     system for stillness, decided after mount;
 *   - the water rests when its surface is off-screen or the
 *     tab is hidden, and resumes on return;
 *   - an empty video address is a still-only sea (the
 *     crystal set), exactly as on the disc.
 *
 * The hook below is the SeaDisc pattern kept beside it rather
 * than inside it, so the crowned disc's own file is untouched.
 */
function useSeaMotion(video: string) {
  const [motion, setMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!video) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMotion(true);
    }
  }, [video]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && !document.hidden) {
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        }
      },
      { threshold: 0.02 },
    );
    io.observe(v);
    const onVis = () => {
      if (document.hidden) v.pause();
      else v.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [motion]);

  const setVideoRef = (el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el) el.muted = true;
  };
  const stop = () => setMotion(false);
  return { motion, setVideoRef, stop };
}

/**
 * The panel's sea: the still as an SVG image, and — for
 * readers who allow motion — the loop itself over it inside
 * the panel's own clip and coordinates, the SeaDisc pattern
 * in a rectangle. The states render above both, opaque; the
 * water lives only in the panel's water.
 */
export function SeaRect({
  still,
  video,
  x,
  y,
  width,
  height,
  clipId,
}: {
  still: string;
  video: string;
  x: number;
  y: number;
  width: number;
  height: number;
  clipId: string;
}) {
  const { motion, setVideoRef, stop } = useSeaMotion(video);
  return (
    <>
      <image
        href={still}
        x={x}
        y={y}
        width={width}
        height={height}
        clipPath={`url(#${clipId})`}
        preserveAspectRatio="none"
      />
      {motion ? (
        <foreignObject
          x={x}
          y={y}
          width={width}
          height={height}
          clipPath={`url(#${clipId})`}
        >
          <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
            <video
              ref={setVideoRef}
              src={video}
              poster={still}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onError={stop}
              style={{
                display: "block",
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>
        </foreignObject>
      ) : null}
    </>
  );
}

/**
 * The legend strip's sea: three flat layers seated absolutely
 * inside the strip's panel — the still (cover, centered, as
 * the CSS background stood), the loop over it for readers who
 * allow motion, and the soft dark veil over both, so the
 * key's words and swatches keep the contrast they were
 * crowned with. The panel's own content renders above these
 * layers in a positioned sibling; the layers never move it.
 */
export function SeaStripMedia({
  still,
  video,
}: {
  still: string;
  video: string;
}) {
  const { motion, setVideoRef, stop } = useSeaMotion(video);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- a true frame of the sea as the strip's ground; the optimizer would recompress it away from the water the map swims in */}
      <img
        src={still}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 block h-full w-full select-none object-cover"
      />
      {motion ? (
        <video
          ref={setVideoRef}
          src={video}
          poster={still}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onError={stop}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full object-cover"
        />
      ) : null}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(8, 26, 38, 0.30), rgba(8, 26, 38, 0.30))",
        }}
      />
    </>
  );
}
