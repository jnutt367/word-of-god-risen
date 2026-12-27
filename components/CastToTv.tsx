"use client";

import { useEffect, useRef, useState } from "react";
import { filmUrl, type ChapterFilm } from "@/lib/films";
import type { ChapterVideo } from "@/lib/videos";
import { beatWatch } from "@/lib/heartbeat";

/**
 * "Cast to TV" — put this chapter on the television, controlled
 * from the phone (Jason, Dec 26, 2026: Fire Stick + YouTube).
 *
 * The honest routes, because a web page cannot beam itself into a
 * Fire Stick:
 *
 * 1. YouTube route (the Fire Stick way): when this chapter has a
 *    film or Short on the TruVINE channel, one tap opens it in
 *    YouTube on the phone. There the reader taps YouTube's own
 *    cast icon and picks the Fire TV — the film plays on the big
 *    screen and the phone becomes the remote (play, pause, seek,
 *    volume). Same Wi-Fi, YouTube open on the TV.
 * 2. Chapter audio route: where the browser offers the Remote
 *    Playback API (Chrome on Android, to Chromecast / Google TV),
 *    the chapter's Teddy recording can be sent to the TV directly
 *    and controlled from the phone. Fire Stick does not take
 *    Google Cast, so this is offered as what it is, never dressed
 *    up as a Fire Stick feature.
 * 3. Reading route: copy this chapter's link and open it in the
 *    Fire Stick's Silk browser to read on the TV — for chapters
 *    whose film has not been made yet.
 */

interface Props {
  slug: string;
  bookTitle: string;
  chapterIdx: number;
  chapterNum: number;
  film: ChapterFilm | null;
  videos: ChapterVideo[];
}

type RemoteAudio = HTMLAudioElement & {
  remote?: {
    prompt: () => Promise<void>;
    state?: string;
  };
  disableRemotePlayback?: boolean;
};

export default function CastToTv({
  slug,
  bookTitle,
  chapterIdx,
  chapterNum,
  film,
  videos,
}: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [canRemoteAudio, setCanRemoteAudio] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const panelRef = useRef<HTMLSpanElement>(null);
  const audioRef = useRef<RemoteAudio | null>(null);

  // Jason's cast default (Dec 26, 2026): the widescreen when it is
  // made in the new pan-out version; otherwise the Short. A chapter
  // film (Mark 1) or an older widescreen is the fallback when the
  // chapter has no Short to cast.
  const newWide = videos.find((v) => v.widescreen?.newVersion)?.widescreen;
  const castTarget = newWide
    ? { id: newWide.id, title: newWide.title, url: filmUrl(newWide.id) }
    : videos[0]
      ? {
          id: videos[0].id,
          title: videos[0].title,
          // watch?v= (not /shorts/) so the YouTube app opens it as a
          // normal video that can be cast to the TV.
          url: `https://www.youtube.com/watch?v=${videos[0].id}`,
        }
      : film
        ? { id: film.id, title: film.title, url: filmUrl(film.id) }
        : null;

  const chapterPath = `/book/${slug}/${chapterIdx}`;
  const chapterUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${chapterPath}`
      : `https://word-of-god-risen.vercel.app${chapterPath}`;

  // Look up this chapter's recording and whether this browser can
  // send audio to a TV at all — only offered when both are real.
  useEffect(() => {
    if (!open) return;
    let live = true;
    fetch("/audio-manifest.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : {}))
      .then((m: Record<string, string>) => {
        if (live) setAudioUrl(m[`${slug}:${chapterNum}`] ?? null);
      })
      .catch(() => {
        if (live) setAudioUrl(null);
      });
    return () => {
      live = false;
    };
  }, [open, slug, chapterNum]);

  // Close on outside tap / Escape, like the reader's other panels.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const copyChapterLink = async () => {
    try {
      await navigator.clipboard.writeText(chapterUrl);
      setCopied(true);
      setNotice(null);
    } catch {
      setNotice(`Copy this link for the TV browser: ${chapterUrl}`);
    }
  };

  const castAudio = async () => {
    if (!audioUrl) return;
    setNotice(null);
    try {
      let a = audioRef.current;
      if (!a) {
        a = new Audio() as RemoteAudio;
        a.preload = "metadata";
        audioRef.current = a;
      }
      if (a.src !== new URL(audioUrl, window.location.origin).href) {
        a.src = audioUrl;
      }
      // The browser shows its own device picker; once connected,
      // this phone's play/pause/seek drive the TV.
      if (typeof a.remote?.prompt !== "function") {
        throw new Error("Remote playback is not available in this browser");
      }
      await a.remote.prompt();
      if (a.remote.state === "disconnected") {
        throw new Error("No TV connected");
      }
      await a.play().catch(() => {});
      setNotice(
        "Connected — Grandpa Teddy is reading on the TV. Your phone is the remote."
      );
    } catch {
      setNotice(
        "No TV answered just now. Make sure the TV is on and on the same Wi-Fi, then try again — or use the YouTube route above for a Fire Stick."
      );
    }
  };

  return (
    <span ref={panelRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => {
          const probe = document.createElement("audio") as RemoteAudio;
          setCanRemoteAudio(
            typeof probe.remote?.prompt === "function" &&
              probe.disableRemotePlayback !== true
          );
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`Cast ${bookTitle} ${chapterNum} to your TV`}
        title="Watch or listen on your TV"
        className="min-h-12 rounded-full border border-[var(--reader-line)] px-4 py-1.5 text-sm font-medium text-[var(--reader-muted)] transition-colors hover:text-[var(--reader-verse-num)] sm:min-h-0"
      >
        <span aria-hidden="true">📺</span>
        <span className="hidden sm:inline"> Cast to TV</span>
        <span className="sm:hidden"> TV</span>
      </button>
      {open && (
        <div
          role="region"
          aria-label="Cast this chapter to your TV"
          // Phones: fixed inside the screen edges. The TV button sits
          // on the left of the toolbar, so a panel anchored to the
          // button's right edge at 92vw ran off the left of Jason's
          // phone (Dec 26 screenshot). Desktop keeps the dropdown.
          className="fixed inset-x-4 top-40 z-50 max-h-[calc(100dvh-11rem)] overflow-y-auto overscroll-contain rounded-xl border border-[var(--reader-line)] bg-[var(--reader-card)] p-4 text-left shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:max-h-[80dvh] sm:w-[26rem]"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold text-[var(--reader-ink)]">
              {bookTitle} {chapterNum} on your TV
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close cast panel"
              className="-mr-2 -mt-2 flex min-h-11 min-w-11 items-center justify-center rounded-full text-lg text-[var(--reader-muted)] transition-colors hover:text-[var(--reader-verse-num)]"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          {castTarget ? (
            <>
              <p className="mt-2 text-sm leading-relaxed text-[var(--reader-muted)]">
                For a Fire Stick or any TV with YouTube:
              </p>
              <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-[var(--reader-muted)]">
                <li>Turn the TV on and open YouTube there.</li>
                <li>
                  Tap the button below — it opens{" "}
                  <span className="text-[var(--reader-ink)]">
                    {castTarget.title}
                  </span>{" "}
                  in YouTube on your phone.
                </li>
                <li>
                  Tap YouTube&rsquo;s cast icon (a rectangle with waves)
                  and choose your TV. The film plays on the big screen
                  and your phone becomes the remote.
                </li>
              </ol>
              <a
                href={castTarget.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => beatWatch(castTarget.id)}
                className="mt-3 flex min-h-12 items-center justify-center rounded-lg bg-[var(--reader-verse-num)] px-4 py-2 text-sm font-semibold text-[var(--reader-bg)] transition-opacity hover:opacity-90"
              >
                📺 Open in YouTube to cast
              </a>
            </>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-[var(--reader-muted)]">
              This chapter&rsquo;s film hasn&rsquo;t been made yet, so
              there&rsquo;s nothing to cast through YouTube — but you
              can still read it on the big screen: open the Silk
              browser on your Fire Stick and go to this chapter&rsquo;s
              link.
            </p>
          )}

          {canRemoteAudio && audioUrl && (
            <button
              type="button"
              onClick={castAudio}
              className="mt-3 flex min-h-12 w-full items-center justify-center rounded-lg border border-[var(--reader-line)] px-4 py-2 text-sm font-semibold text-[var(--reader-ink)] transition-colors hover:border-[var(--reader-verse-num)]/50"
            >
              🎧 Cast the chapter audio to a TV
            </button>
          )}
          {canRemoteAudio && audioUrl && (
            <p className="mt-1 text-xs leading-relaxed text-[var(--reader-muted)]">
              Audio casting works to Chromecast and Google TV. A Fire
              Stick takes the YouTube route above.
            </p>
          )}

          <button
            type="button"
            onClick={copyChapterLink}
            className="mt-3 flex min-h-12 w-full items-center justify-center rounded-lg border border-[var(--reader-line)] px-4 py-2 text-sm font-medium text-[var(--reader-muted)] transition-colors hover:text-[var(--reader-verse-num)]"
          >
            {copied ? "✓ Link copied for the TV browser" : "Copy this chapter's link"}
          </button>
          {notice && (
            <p
              role="status"
              className="mt-3 rounded-lg border border-[var(--reader-line)] px-3 py-2 text-sm text-[var(--reader-ink)]"
            >
              {notice}
            </p>
          )}
        </div>
      )}
    </span>
  );
}
