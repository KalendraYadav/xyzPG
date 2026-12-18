import Link from "next/link";
import type { Metadata } from "next";
import { getProperties, getSite } from "@/lib/data";
import { FACILITIES, GENDER, SHARING, availability, cover, inr, startingRent } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";
import type { Media } from "@/lib/types";
import Photo from "@/components/Photo";
import PropertyCard from "@/components/PropertyCard";
import SearchPanel from "@/components/SearchPanel";
import Icon, { type IconName } from "@/components/Icon";
import HeroSlider from "@/components/HeroSlider";
import SpacesGallery from "@/components/SpacesGallery";

export const revalidate = 60;
export const metadata: Metadata = pageMetadata({
  title: "PG in Greater Noida for Students & Professionals | Maa Jagdamba PG",
  description:
    "Explore boys PG, girls PG, and co-living accommodation in Greater Noida. Compare single, double, and triple-sharing rooms, facilities, and rent directly with the owner.",
  path: "/",
  keywords: [
    "PG in Greater Noida",
    "Paying Guest Accommodation in Greater Noida",
    "Boys PG in Greater Noida",
    "Girls PG in Greater Noida",
    "Student accommodation in Greater Noida",
    "Affordable PG accommodation",
  ],
});

export default async function Home() {
  const [properties, site] = await Promise.all([getProperties(), getSite()]);
  const offered = Object.keys(FACILITIES).filter((k) => properties.some((p) => p.facilities.includes(k)));
  const featured = [...properties].sort((a, b) => Number(availability(b).open) - Number(availability(a).open));

  // Round shortcuts: only the kinds of stay that actually exist, with distinct real photos where available.
  const usedPhotos = new Set<string>();
  const pickStayPhoto = (pool: Media[], fallback?: Media) => {
    const real = pool.filter((m) => m.type === "image" && !m.url.endsWith(".svg"));
    const chosen = real.find((m) => !usedPhotos.has(m.url)) ?? real[0] ?? pool.find((m) => !usedPhotos.has(m.url)) ?? fallback;
    if (chosen) usedPhotos.add(chosen.url);
    return chosen;
  };
  const stays: { label: string; href: string; photo?: Media }[] = [
    ...(["boys", "girls", "unisex"] as const).flatMap((g) => {
      const here = properties.filter((p) => p.gender === g);
      return here.length ? [{ label: `${GENDER[g]} PG`, href: `/explore?gender=${g}`, photo: pickStayPhoto(here.flatMap((p) => p.media), cover(here[0])) }] : [];
    }),
    ...[1, 2, 3].flatMap((n) => {
      const here = properties.filter((p) => p.rooms.some((r) => r.sharing === n));
      const all = here.flatMap((p) => p.media.filter((m) => m.type === "image"));
      const roomOnly = all.filter((m) => m.category === "Room");
      return here.length ? [{ label: `${SHARING[n]} room`, href: `/explore?sharing=${n}`, photo: pickStayPhoto([...roomOnly, ...all], all[0]) }] : [];
    }),
  ];
  const areas = [...new Set(properties.map((p) => p.area).filter(Boolean))];

  return (
    <>
      <HeroSlider heroImage={site.heroImage} />

      <div className="wrap mt-7"><SearchPanel areas={areas} /></div>

      {stays.length > 0 && (
        <section className="wrap mt-8" aria-labelledby="stays">
          <h2 id="stays" className="h-section lg:text-center">Find your kind of stay</h2>
          <ul className="scroller -mx-4 mt-4 gap-4 px-4 pb-3 sm:mx-0 sm:gap-8 sm:px-0 lg:justify-center lg:gap-12 lg:pt-2">
            {stays.map((s, i) => (
              <li key={s.label} className="shrink-0 animate-rise snap-start text-center" style={{ animationDelay: `${i * 70}ms` }}>
                <Link href={s.href} className="group block">
                  <span className="block size-20 overflow-hidden rounded-[50%] shadow-soft transition-[translate] duration-300 group-hover:-translate-y-1.5 sm:size-28"><Photo media={s.photo} alt="" sizes="120px" /></span>
                  <span className="mt-2 block text-sm font-medium">{s.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap mt-8" aria-labelledby="featured">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 id="featured" className="h-section">Featured PG</h2>
          {properties.length > 0 && <Link href="/explore" className="shrink-0 py-2 font-semibold text-brand">See all</Link>}
        </div>
        {featured.length ? (
          <div className="scroller -mx-4 scroll-pl-4 gap-4 px-4 pb-4 sm:mx-0 sm:scroll-pl-0 sm:px-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible">
            {featured.slice(0, 3).map((p) => {
              const rent = startingRent(p);
              return (
                <Link key={p.id} href={`/pg/${p.slug}`} className="group relative h-96 w-[82%] shrink-0 snap-start overflow-hidden rounded-[1.75rem] text-white shadow-soft min-[425px]:w-[74%] sm:w-80 lg:h-[28rem] lg:w-auto">
                  <Photo media={cover(p)} alt="" sizes="360px" className="transition-transform duration-700 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/20 to-black/60" />
                  <span className="absolute inset-x-0 top-0 p-5">
                    <span className="block text-2xl font-semibold">{p.name}</span>
                    <span className="block">{[p.area, p.city].filter(Boolean).join(", ")}</span>
                    <span className="mt-2 flex items-center gap-3 font-semibold text-lemon">View details <Icon name="right" className="size-6 animate-nudge" /></span>
                  </span>
                  <span className="absolute inset-x-0 bottom-5 flex justify-center">
                    <span className="btn-primary">{rent ? `From ${inr(rent)} / month` : "Ask for rent"}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="panel py-10 text-center">
            <p className="font-bold">No PG is listed online yet.</p>
            <p className="mt-1 text-muted">Please contact us to ask about rooms.</p>
            <Link href="/contact" className="btn-primary mt-5">Contact us</Link>
          </div>
        )}
      </section>

      {featured.length > 3 && (
        <section className="wrap reveal mt-10" aria-labelledby="all">
          <h2 id="all" className="h-section mb-1">More stays</h2>
          <p className="mb-4 text-muted">Rent and rooms are listed for each property.</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.slice(3, 9).map((p) => <PropertyCard key={p.id} p={p} whatsapp={site.whatsapp} />)}</div>
        </section>
      )}

      {offered.length > 0 && (
        <section className="wrap reveal mt-10" aria-labelledby="fac">
          <div className="rounded-[2rem] bg-sky p-5 sm:p-8">
            <h2 id="fac" className="h-section">Amenities</h2>
            <p className="text-sm text-muted">Offered differs by property.</p>
            <ul className="mt-5 grid grid-cols-3 gap-x-2 gap-y-5 min-[425px]:grid-cols-4 sm:grid-cols-6 lg:grid-cols-11">
              {offered.map((k) => (
                <li key={k} className="text-center">
                  <Link href="/facilities" className="group block">
                    <span className="mx-auto grid size-14 place-items-center rounded-full bg-white text-ink transition-[translate] group-hover:-translate-y-1"><Icon name={k as IconName} className="size-7" /></span>
                    <span className="mt-1.5 block text-xs leading-tight font-medium">{FACILITIES[k].label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <SpacesGallery />
    </>
  );
}
