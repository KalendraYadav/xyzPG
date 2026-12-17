import type { Media } from "@/lib/types";

/** Fills its (aspect-ratio) parent. Serves the owner's resized renditions through srcset. */
export default function Photo({ media, alt, sizes = "(min-width: 1024px) 33vw, 100vw", priority = false, className = "" }: {
  media?: Media; alt?: string; sizes?: string; priority?: boolean; className?: string;
}) {
  if (!media) return <div className={`grid size-full place-items-center bg-ivory text-sm font-medium text-muted ${className}`}>Photos coming soon</div>;
  const srcSet = media.sizes && Object.entries(media.sizes).map(([w, u]) => `${u} ${w}w`).join(", ");
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={media.url} srcSet={srcSet || undefined} sizes={srcSet ? sizes : undefined} alt={alt ?? media.alt}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async"
      className={`size-full object-cover ${className}`} />
  );
}
