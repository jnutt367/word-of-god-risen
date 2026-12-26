/**
 * YouTube thumbnail as a plain <img>.
 *
 * Deliberately NOT next/image: YouTube serves pre-optimized thumbnails, so
 * the Image Optimization API adds a server round-trip and failure modes for
 * zero visual benefit. loading="lazy" keeps it cheap.
 */
export default function YouTubeThumb({
  id,
  thumb,
  thumbAlt,
}: {
  id: string;
  /** Local treated thumbnail art (public/), preferred over
   * YouTube's landscape hqdefault crop in a vertical tile —
   * the Christmas grid's dressing, for any film that carries it. */
  thumb?: string;
  thumbAlt?: string;
}) {
  return (
    <img
      src={thumb ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
      alt={thumb ? (thumbAlt ?? "") : ""}
      loading="lazy"
      draggable={false}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}
