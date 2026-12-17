"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Media } from "@/lib/types";
import Photo from "./Photo";
import Icon from "./Icon";

/** Swipeable photos with dots; arrows optional. Only the first few load until swiped. */
export default function CardPhotos({ images, href, label, arrows = false }: { images: Media[]; href?: string; label: string; arrows?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const list = images.slice(0, 5);
  const go = (d: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: ((at + d + list.length) % list.length) * el.clientWidth, behavior: "smooth" });
  };
  const frame = (m: Media | undefined, key: string) => {
    const photo = <Photo media={m} alt={m ? `${label}: ${m.category}` : undefined} className="transition-transform duration-700 group-hover:scale-105" />;
    return href
      ? <Link key={key} href={href} tabIndex={-1} aria-label={label} className="size-full shrink-0 snap-center overflow-hidden">{photo}</Link>
      : <div key={key} className="size-full shrink-0 snap-center overflow-hidden">{photo}</div>;
  };
  return (
    <div className="relative size-full">
      <div ref={track} className="scroller size-full" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / (e.currentTarget.clientWidth || 1)))}>
        {list.length ? list.map((m) => frame(m, m.id)) : frame(undefined, "none")}
      </div>
      {list.length > 1 && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center gap-1.5 bg-gradient-to-t from-black/55 to-transparent pt-10 pb-3" aria-hidden="true">
            {list.map((m, i) => <span key={m.id} className={`h-2 rounded-full border border-white transition-all duration-300 ${i === at ? "w-4 bg-white" : "w-2"}`} />)}
          </div>
          {arrows && (["left", "right"] as const).map((side) => (
            <button key={side} type="button" onClick={() => go(side === "left" ? -1 : 1)} aria-label={side === "left" ? "Previous photo" : "Next photo"}
              className={`absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-white transition-[scale] active:scale-90 ${side === "left" ? "left-2" : "right-2"}`}>
              <Icon name={side} />
            </button>
          ))}
        </>
      )}
    </div>
  );
}
