import Image from "next/image";

interface GalleryPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

const PHOTOS = {
  twinStudy: {
    src: "/gallery/twin-study-room.jpg",
    alt: "Twin-sharing PG bedroom with two single beds, dual wooden study desks, ergonomic chairs, and overhead shelving",
    width: 735,
    height: 492,
  },
  singleStudio: {
    src: "/gallery/single-studio-room.jpg",
    alt: "Spacious single-occupancy PG room with double bed, study desk, reading corner, and warm lighting",
    width: 731,
    height: 500,
  },
  twinSage: {
    src: "/gallery/twin-sage-room.jpg",
    alt: "Modern twin-sharing student room with sage accent walls, built-in dual study desks, and storage drawers",
    width: 740,
    height: 500,
  },
  singleTeal: {
    src: "/gallery/single-teal-room.jpg",
    alt: "Bright single PG room with study desk, window dining nook, and comfortable bedding",
    width: 710,
    height: 531,
  },
  doubleWardrobe: {
    src: "/gallery/double-wardrobe-room.jpg",
    alt: "Clean double-sharing PG bedroom with full-height wardrobes, air conditioning, and ceiling fan",
    width: 740,
    height: 516,
  },
  commonLounge: {
    src: "/gallery/common-lounge-dining.jpg",
    alt: "Bright co-living common lounge and shared dining space with modular seating and communal tables",
    width: 751,
    height: 498,
  },
} satisfies Record<string, GalleryPhoto>;

const ROW_ONE: GalleryPhoto[] = [
  PHOTOS.twinStudy,
  PHOTOS.commonLounge,
  PHOTOS.singleTeal,
  PHOTOS.doubleWardrobe,
  PHOTOS.twinSage,
  PHOTOS.singleStudio,
];

const ROW_TWO: GalleryPhoto[] = [
  PHOTOS.singleStudio,
  PHOTOS.twinSage,
  PHOTOS.doubleWardrobe,
  PHOTOS.singleTeal,
  PHOTOS.commonLounge,
  PHOTOS.twinStudy,
];

function MarqueeRow({ photos, direction, label }: {
  photos: GalleryPhoto[];
  direction: "left" | "right";
  label: string;
}) {
  const trackClass = direction === "left" ? "marquee-track-left" : "marquee-track-right";

  return (
    <div className="marquee-row marquee-viewport" role="region" aria-label={label}>
      <div className={`marquee-track ${trackClass}`}>
        {([false, true] as const).map((isClone) => (
          <ul
            key={isClone ? "clone" : "primary"}
            aria-hidden={isClone || undefined}
            className={`${isClone ? "marquee-clone " : ""}flex shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5`}
          >
            {photos.map((photo) => (
              <li
                key={photo.src}
                className="aspect-[3/2] w-[260px] shrink-0 overflow-hidden rounded-[1.5rem] bg-ivory shadow-[0_2px_6px_rgb(17_26_18/0.05),0_12px_28px_rgb(17_26_18/0.08)] sm:w-[330px] sm:rounded-[1.75rem] lg:w-[400px]"
              >
                <Image
                  src={photo.src}
                  alt={isClone ? "" : photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 330px, 260px"
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** Dual-row, opposite-direction infinite CSS marquee showcasing authentic PG living spaces. */
export default function SpacesGallery() {
  return (
    <section className="cv-auto mt-14 sm:mt-16" aria-labelledby="spaces-heading">
      <div className="wrap text-center">
        <h2 id="spaces-heading" className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink min-[375px]:text-3xl sm:text-4xl">
          Spaces That Feel Like Home.
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-base text-muted sm:text-lg">
          Thoughtfully designed spaces, comfortable rooms and everything you need for a better everyday living experience.
        </p>
      </div>

      <div className="mt-5 flex flex-col sm:mt-7 sm:gap-1">
        <MarqueeRow photos={ROW_ONE} direction="left" label="PG bedrooms and common spaces, row 1" />
        <MarqueeRow photos={ROW_TWO} direction="right" label="PG bedrooms and study areas, row 2" />
      </div>
    </section>
  );
}
