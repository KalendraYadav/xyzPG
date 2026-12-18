import Link from "next/link";
import type { Metadata } from "next";
import { getProperties } from "@/lib/data";
import { FACILITIES } from "@/lib/utils";
import type { Media } from "@/lib/types";
import Photo from "@/components/Photo";
import Icon, { type IconName } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const revalidate = 60;
export const metadata: Metadata = pageMetadata({
  title: "PG Facilities & Everyday Amenities in Greater Noida",
  description:
    "Review everyday facilities offered across our PG residences: furnished rooms, study desks, Wi-Fi, RO drinking water, housekeeping, laundry, and power backup.",
  path: "/facilities",
});

const FACILITY_IMAGES: Record<string, Media> = {
  furnished: { id: "fac-furnished", type: "image", url: "/gallery/twin-study-room.jpg", category: "Room", alt: "Furnished PG room with beds and study desks" },
  wifi: { id: "fac-wifi", type: "image", url: "/gallery/single-studio-room.jpg", category: "Room", alt: "Study-ready room with high-speed Wi-Fi workspace" },
  food: { id: "fac-food", type: "image", url: "/gallery/common-lounge-dining.jpg", category: "Dining", alt: "Shared dining and lounge area" },
  ro: { id: "fac-ro", type: "image", url: "/gallery/common-lounge-dining.jpg", category: "Dining", alt: "Common dining area with RO drinking water access" },
  bathroom: { id: "fac-bathroom", type: "image", url: "/gallery/single-teal-room.jpg", category: "Room", alt: "Bright single PG room with attached facilities" },
  housekeeping: { id: "fac-housekeeping", type: "image", url: "/gallery/double-wardrobe-room.jpg", category: "Room", alt: "Clean, freshly maintained PG bedroom" },
  laundry: { id: "fac-laundry", type: "image", url: "/gallery/double-wardrobe-room.jpg", category: "Room", alt: "Bedroom with full-height wardrobes and laundry service" },
  power: { id: "fac-power", type: "image", url: "/gallery/twin-sage-room.jpg", category: "Room", alt: "Well-lit twin room with power backup" },
  parking: { id: "fac-parking", type: "image", url: "/images/pg-building.jpg", category: "Building", alt: "PG residence building exterior and parking access" },
  security: { id: "fac-security", type: "image", url: "/images/pg-building.jpg", category: "Building", alt: "Secure PG residence entrance" },
  common: { id: "fac-common", type: "image", url: "/gallery/common-lounge-dining.jpg", category: "Common area", alt: "Bright co-living common lounge" },
};

const FALLBACK_SHOTS: Media[] = [
  FACILITY_IMAGES.furnished,
  FACILITY_IMAGES.common,
  FACILITY_IMAGES.security,
];

export default async function Facilities() {
  const properties = await getProperties();
  const offered = Object.entries(FACILITIES).filter(([k]) => properties.some((p) => p.facilities.includes(k)));

  const realMedia = properties.flatMap((p) => p.media).filter((m) => m.type === "image" && !m.url.endsWith(".svg"));
  const findReal = (category: string) => realMedia.find((m) => m.category === category);
  const picked = [findReal("Room"), findReal("Common area"), findReal("Building")].filter((m): m is Media => Boolean(m));
  const shots = [...picked, ...FALLBACK_SHOTS.filter((f) => !picked.some((p) => p.url === f.url))].slice(0, 3);

  return (
    <div className="wrap pt-8 pb-6">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Facilities", path: "/facilities" }])} />
      <h1 className="h-page">Facilities and services</h1>
      <p className="mt-3 max-w-2xl text-muted">Facilities differ between properties. Under each one you can see exactly where it is offered.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {shots.map((m) => (
          <div key={m.id + m.url} className="aspect-[4/3] overflow-hidden rounded-2xl bg-ivory shadow-soft">
            <Photo media={m} sizes="(min-width: 640px) 33vw, 100vw" />
          </div>
        ))}
      </div>

      {offered.length === 0 ? (
        <div className="panel mt-6">
          <p className="font-bold">Facility details are not listed yet.</p>
          <p className="text-muted">Please <Link href="/contact" className="font-semibold text-brand">ask us</Link> about a property.</p>
        </div>
      ) : (
        <dl className="mt-8 grid gap-4 lg:grid-cols-2">
          {offered.map(([k, f]) => {
            const at = properties.filter((p) => p.facilities.includes(k));
            const atReal = at.flatMap((p) => p.media).filter((m) => m.type === "image" && !m.url.endsWith(".svg"));
            const thumb = FACILITY_IMAGES[k] ?? atReal[0] ?? FALLBACK_SHOTS[0];
            return (
              <div key={k} className="flex flex-col gap-3.5 rounded-2xl border border-line bg-white p-4 shadow-soft min-[425px]:flex-row min-[425px]:gap-4">
                <div className="aspect-[16/9] w-full shrink-0 self-start overflow-hidden rounded-xl bg-ivory min-[425px]:aspect-[4/3] min-[425px]:w-24 sm:w-28">
                  <Photo media={thumb} alt={f.label} sizes="(min-width: 425px) 120px, 100vw" />
                </div>
                <div className="min-w-0 flex-1">
                  <dt className="flex items-center gap-2 text-lg leading-snug font-bold">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-olive text-brand">
                      <Icon name={k as IconName} className="size-4" />
                    </span>
                    <span>{f.label}</span>
                  </dt>
                  <dd className="mt-1 text-sm text-muted">{f.text}</dd>
                  <dd className="mt-2.5 flex flex-wrap gap-1.5">
                    {at.map((p) => <Link key={p.id} href={`/pg/${p.slug}`} className="chip !min-h-8 !px-3 !text-xs">{p.name}</Link>)}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
}
