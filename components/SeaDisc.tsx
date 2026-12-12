"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The sea in motion (Dec 4, 2026 — the real water; the whole
 * story lives in lib/sea-assets.ts): a still frame of the water
 * stands first — it is the poster, the reduced-motion sea, and
 * the fallback if the video cannot play — and, for readers who
 * allow motion, the footage itself plays over the still, under
 * every land and light, so the sea moves exactly where the
 * painted texture lay.
 *
 * THE LAYER LAW (Dec 12, 2026 — the iOS fix): the video is a
 * PLAIN HTML layer, never HTML inside SVG. It used to ride in
 * an SVG <foreignObject> inside the map's own <svg>, clipped
 * by the disc's clipPath. Chrome and Android honor that;
 * iOS Safari does not — on Austin's iPhone (Dec 12, 2026) the
 * foreignObject's content was composited at its unscaled
 * user-unit size (1000 units ≈ 1000 CSS px) and the clip was
 * ignored, so a giant dark sea disc escaped the frame and
 * covered the page below. WebKit on desktop sizes it
 * correctly, which is why the bug hid until a real iPhone
 * met it. So every map surface now sandwiches its water the
 * same way: an underlay SVG carries the sea's ground (the
 * gradient + the still, native SVG, always correct), this
 * HTML video layer sits between it and the main SVG, and the
 * main SVG carries the world above. The painting never
 * changed — only the layer the moving water rides on.
 *
 * The discipline is the disc's own, unchanged: the still
 * stands first; motion mounts only for readers who have not
 * asked the system for stillness, decided after mount; the
 * water rests when its surface is off-screen or the tab is
 * hidden, and resumes on return; an empty video address is a
 * still-only sea (the crystal set, lib/sea-assets.ts); an
 * error retires the video and the still carries the sea.
 */
export function useSeaVideo(video: string) {
  const [motion, setMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Motion only for readers who have not asked the system for
  // stillness — decided after mount, so the still is what the
  // page first paints for everyone. An empty video address is
  // a still-only sea: no motion is ever mounted for it.
  useEffect(() => {
    if (!video) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMotion(true);
    }
  }, [video]);

  // Rest the water when it is not being seen: off-screen or a
  // hidden tab pauses it; returning resumes it.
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
 * The living water itself: one <video> element, sized and
 * clipped entirely by the HTML layer its caller wraps around
 * it (see the layer law above). Renders nothing until motion
 * is allowed and decided — the still beneath carries the sea
 * until then, and forever if the video cannot play.
 */
export function SeaVideo({
  still,
  video,
  className,
}: {
  still: string;
  video: string;
  className?: string;
}) {
  const { motion, setVideoRef, stop } = useSeaVideo(video);
  if (!motion) return null;
  return (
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
      className={className}
      style={{ display: "block", objectFit: "cover" }}
    />
  );
}
