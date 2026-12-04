"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The disc's sea (Dec 4, 2026 — the real water; the whole story
 * lives in lib/sea-assets.ts): a still frame of the water stands
 * first — it is the poster, the reduced-motion sea, and the
 * fallback if the video cannot play — and, for readers who allow
 * motion, the footage itself plays over it inside the disc's own
 * clip and coordinates, so the sea zooms with the map exactly as
 * the painted texture did. The video rests when the disc is
 * off-screen or the tab is hidden, the way the life in the water
 * rests; and it never covers a light — everything of the world
 * renders above it.
 */
export default function SeaDisc({
  still,
  video,
  clipId,
}: {
  still: string;
  video: string;
  clipId: string;
}) {
  const [motion, setMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Motion only for readers who have not asked the system for
  // stillness — decided after mount, so the still is what the
  // page first paints for everyone. An empty video address is a
  // still-only sea (the crystal set, lib/sea-assets.ts): no
  // motion is ever mounted for it.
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

  return (
    <>
      <image
        href={still}
        x="0"
        y="0"
        width="1000"
        height="1000"
        clipPath={`url(#${clipId})`}
        preserveAspectRatio="none"
      />
      {motion ? (
        <foreignObject
          x="0"
          y="0"
          width="1000"
          height="1000"
          clipPath={`url(#${clipId})`}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              overflow: "hidden",
            }}
          >
            <video
              ref={(el) => {
                videoRef.current = el;
                if (el) el.muted = true;
              }}
              src={video}
              poster={still}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onError={() => setMotion(false)}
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
