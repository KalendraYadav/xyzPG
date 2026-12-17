"use client";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/lib/types";
import { videoEmbed } from "@/lib/utils";
import Photo from "./Photo";
import Icon from "./Icon";

export default function Gallery({ media, coverId, name }: { media: Media[]; coverId: string; name: string }) {
  const images = media.filter((m) => m.type === "image");
  images.sort((a, b) => Number(b.id === coverId) - Number(a.id === coverId));
  const videos = media.filter((m) => m.type === "video");
  const [at, setAt] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const go = (d: number) => setAt((i) => (i === null ? null : (i + d + images.length) % images.length));
  useEffect(() => { if (at !== null && !dialog.current?.open) dialog.current?.showModal(); }, [at]);

  const thumb = (m: Media, i: number, className: string, sizes: string) => (
    <button key={m.id} onClick={() => setAt(i)} className={`overflow-hidden ${className}`} aria-label={`Enlarge photo ${i + 1} of ${images.length}: ${m.category}`}>
      <Photo media={m} priority={i === 0} sizes={sizes} />
    </button>
  );

  return (
    <section aria-label="Photos and videos">
      {images.length === 0 ? (
        <div className="aspect-[16/9] overflow-hidden rounded-2xl"><Photo /></div>
      ) : (
        <>
          <div className="relative -mx-4 sm:hidden">
            <div className="scroller aspect-[4/3] overflow-y-hidden rounded-b-[2rem]"
              onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / (e.currentTarget.clientWidth || 1)))}>
              {images.map((m, i) => thumb(m, i, "w-full shrink-0 snap-center", "100vw"))}
            </div>
            <span className="absolute right-3 bottom-3 rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold text-white">{slide + 1} / {images.length} · {images[slide]?.category}</span>
          </div>
          <div className={`relative hidden h-[28rem] gap-2 overflow-hidden rounded-[2rem] sm:grid ${images.length >= 5 ? "grid-cols-4 grid-rows-2" : images.length > 1 ? "grid-cols-2" : ""}`}>
            {thumb(images[0], 0, images.length >= 5 ? "col-span-2 row-span-2" : "", "50vw")}
            {images.slice(1, images.length >= 5 ? 5 : 2).map((m, i) => thumb(m, i + 1, "", "25vw"))}
            <button onClick={() => setAt(0)} className="btn-ghost btn-sm absolute right-4 bottom-4 shadow-soft">View all {images.length} photos</button>
          </div>
        </>
      )}
      {videos.length > 0 && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {videos.map((v) => videoEmbed(v.url)
            ? <iframe key={v.id} src={videoEmbed(v.url)} title={v.alt || `${name} video`} loading="lazy" allow="fullscreen; encrypted-media; picture-in-picture" className="aspect-video w-full rounded-2xl" />
            : <video key={v.id} src={v.url} controls preload="metadata" playsInline className="aspect-video w-full rounded-2xl bg-ink" />)}
        </div>
      )}
      <dialog ref={dialog} onClose={() => setAt(null)} aria-label="Photo viewer"
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-black text-white backdrop:bg-black">
        {at !== null && images[at] && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between p-3">
              <p className="text-sm font-semibold">{at + 1} / {images.length} · {images[at].category}</p>
              <button onClick={() => dialog.current?.close()} aria-label="Close" className="grid size-11 place-items-center"><Icon name="close" className="size-6" /></button>
            </div>
            <div className="min-h-0 flex-1"><Photo media={images[at]} sizes="100vw" priority className="!object-contain" /></div>
            <div className="flex justify-center gap-8 p-3">
              <button onClick={() => go(-1)} aria-label="Previous photo" className="grid size-12 place-items-center rounded-full border border-white/30"><Icon name="left" /></button>
              <button onClick={() => go(1)} aria-label="Next photo" className="grid size-12 place-items-center rounded-full border border-white/30"><Icon name="right" /></button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
