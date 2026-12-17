"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Icon from "./Icon";

interface Slide {
  src: string;
  alt: string;
  label: string;
}

const DEFAULT_SLIDES: Slide[] = [
  {
    src: "/gallery/twin-study-room.jpg",
    alt: "Twin-sharing PG bedroom with two single beds, study desks, ergonomic chairs, and daylight windows",
    label: "Twin-Sharing Study Room",
  },
  {
    src: "/gallery/single-studio-room.jpg",
    alt: "Comfortable single-occupancy PG room with double bed, study desk, and reading corner",
    label: "Single-Occupancy Room",
  },
  {
    src: "/gallery/twin-sage-room.jpg",
    alt: "Modern twin-sharing student room with built-in study desks, chairs, and under-bed storage",
    label: "Furnished Student Suite",
  },
  {
    src: "/gallery/common-lounge-dining.jpg",
    alt: "Bright co-living common lounge and shared dining area with modular seating and tables",
    label: "Co-Living Lounge & Dining",
  },
];

const INTERVAL_MS = 2800;

export default function HeroSlider({ heroImage }: { heroImage?: string }) {
  const slides: Slide[] = heroImage
    ? [{ src: heroImage, alt: "Maa Jagdamba PG accommodation", label: "Maa Jagdamba PG" }, ...DEFAULT_SLIDES.slice(0, 3)]
    : DEFAULT_SLIDES;

  const [[index, prev, dir], setSlide] = useState<[number, number | null, 1 | -1]>([0, null, 1]);
  const [controlsActive, setControlsActive] = useState(false);

  const goTo = useCallback((next: number) => {
    setSlide(([cur, p, d]) => {
      const target = ((next % slides.length) + slides.length) % slides.length;
      if (target === cur) return [cur, p, d];
      return [target, cur, target < cur ? -1 : 1];
    });
  }, [slides.length]);

  const step = useCallback((delta: 1 | -1) => {
    setSlide(([cur]) => [((cur + delta) % slides.length + slides.length) % slides.length, cur, delta]);
  }, [slides.length]);

  useEffect(() => {
    if (controlsActive || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => step(1), INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [index, controlsActive, slides.length, step]);

  const current = slides[index] ?? slides[0];

  return (
    <section className="relative bg-mint pb-5 pt-1 sm:pb-8 sm:pt-2 rounded-b-[2.5rem]" aria-label="Featured PG accommodation">
      <div className="mx-auto w-full max-w-[1380px] px-3 sm:px-6">
        <div className="relative min-h-[470px] overflow-hidden rounded-[1.75rem] bg-[#07190c] shadow-soft ring-1 ring-brand/15 sm:min-h-[530px] sm:rounded-[2.25rem] lg:min-h-[590px]">
          {/* Full-bleed photographic slides: LTR when stepping right/auto, RTL when tapping left */}
          {slides.map((slide, i) => {
            const active = i === index;
            const leaving = i === prev && prev !== index;
            const animCls = active
              ? prev === null
                ? "z-[1] opacity-100"
                : dir === 1
                  ? "z-[1] animate-[hero-in-ltr_0.55s_cubic-bezier(0.22,1,0.36,1)_both]"
                  : "z-[1] animate-[hero-in-rtl_0.55s_cubic-bezier(0.22,1,0.36,1)_both]"
              : leaving
                ? dir === 1
                  ? "pointer-events-none z-0 animate-[hero-out-ltr_0.55s_ease-out_forwards]"
                  : "pointer-events-none z-0 animate-[hero-out-rtl_0.55s_ease-out_forwards]"
                : "pointer-events-none z-0 opacity-0";
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={slide.src}
                src={slide.src}
                alt={active ? slide.alt : ""}
                aria-hidden={!active}
                loading="eager"
                fetchPriority={i === 0 ? "high" : "auto"}
                decoding="async"
                className={`absolute inset-0 size-full object-cover ${animCls}`}
              />
            );
          })}

          {/* Green-tinted dark transparent overlay for high contrast while keeping rooms visible */}
          <div aria-hidden="true" className="absolute inset-0 z-[2] bg-gradient-to-r from-[#051409]/90 via-[#0a2413]/70 to-[#06180c]/20" />
          <div aria-hidden="true" className="absolute inset-0 z-[2] bg-gradient-to-t from-[#051409]/70 via-transparent to-[#051409]/25" />

          {/* Subtle architectural hairline frame inspired by editorial layout */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] hidden lg:block">
            <span className="absolute inset-y-0 left-12 w-px bg-white/10" />
            <span className="absolute inset-x-0 bottom-20 h-px bg-white/10" />
          </div>

          {/* Left-aligned editorial content + bottom controls */}
          <div className="relative z-10 flex min-h-[470px] flex-col justify-between px-5 py-8 sm:min-h-[530px] sm:px-10 sm:py-11 lg:min-h-[590px] lg:px-16 lg:py-12">
            <div className="my-auto max-w-xl animate-rise">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-mint backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-lemon" aria-hidden="true" />
                PG &amp; Co-Living Accommodation
              </span>

              <h1 className="mt-5 text-[2.15rem] leading-[1.08] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
                A Better Place to{" "}
                <span className="text-mint">Live, Grow &amp; Belong.</span>
              </h1>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">
                Discover comfortable, affordable and well-maintained PG accommodation designed for students and working professionals.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link href="/explore" className="btn-primary min-h-12 px-7 shadow-soft">
                  Explore Our PGs
                </Link>
                <Link
                  href="/explore?open=1"
                  className="btn min-h-12 border border-white/30 bg-white/12 px-6 text-white backdrop-blur-md hover:border-white/50 hover:bg-white/20"
                >
                  Find Your Room
                </Link>
              </div>
            </div>

            {/* Bottom bar: subtle room caption on left, carousel controls on right */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <p className="hidden items-center gap-2.5 rounded-full border border-white/15 bg-[#051409]/50 px-3.5 py-1.5 text-xs font-medium text-white/85 backdrop-blur-md sm:inline-flex">
                <span className="font-semibold text-lemon">{String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
                <span aria-hidden="true" className="text-white/35">·</span>
                <span>{current.label}</span>
              </p>

              <div
                className="ml-auto flex items-center gap-2.5 rounded-full border border-white/20 bg-[#051409]/55 p-1.5 backdrop-blur-md"
                role="group"
                aria-label="Slide controls"
                onMouseEnter={() => setControlsActive(true)}
                onMouseLeave={() => setControlsActive(false)}
                onFocusCapture={() => setControlsActive(true)}
                onBlurCapture={() => setControlsActive(false)}
              >
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous room photo"
                  className="grid size-9 place-items-center rounded-full border border-white/15 text-white transition-colors hover:border-brand hover:bg-brand active:scale-95"
                >
                  <Icon name="left" className="size-4" />
                </button>

                <div className="flex items-center gap-1.5 px-1.5">
                  {slides.map((slide, i) => {
                    const active = i === index;
                    return (
                      <button
                        key={slide.src}
                        type="button"
                        onClick={() => goTo(i)}
                        aria-label={`Show slide ${i + 1}: ${slide.label}`}
                        aria-current={active ? "true" : undefined}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          active ? "w-7 bg-lemon" : "w-2 bg-white/40 hover:bg-white/75"
                        }`}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next room photo"
                  className="grid size-9 place-items-center rounded-full border border-white/15 text-white transition-colors hover:border-brand hover:bg-brand active:scale-95"
                >
                  <Icon name="right" className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
