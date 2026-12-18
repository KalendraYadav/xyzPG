import Image from "next/image";
import type { Media } from "@/lib/types";

/** Fills its (aspect-ratio) parent. Optimizes local raster assets with next/image and preserves srcSet for external URLs. */
export default function Photo({ media, alt, sizes = "(min-width: 1024px) 33vw, 100vw", priority = false, className = "" }: {
  media?: Media; alt?: string; sizes?: string; priority?: boolean; className?: string;
}) {
  if (!media) return <div className={`grid size-full place-items-center bg-ivory text-sm font-medium text-muted ${className}`}>Photos coming soon</div>;
  if (media.url.startsWith("/") && !media.url.endsWith(".svg") && !media.sizes) {
    return (
      <Image
        src={media.url}
        alt={alt ?? media.alt}
        width={800}
        height={600}
        sizes={sizes}
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        className={`size-full object-cover ${className}`}
      />
    );
  }
  const srcSet = media.sizes && Object.entries(media.sizes).map(([w, u]) => `${u} ${w}w`).join(", ");
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={media.url} srcSet={srcSet || undefined} sizes={srcSet ? sizes : undefined} alt={alt ?? media.alt}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async"
      className={`size-full object-cover ${className}`} />
  );
}
