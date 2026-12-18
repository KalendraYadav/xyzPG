import Link from "next/link";
import type { Metadata } from "next";
import { getProperties, getSite } from "@/lib/data";
import { cover, inr, startingRent } from "@/lib/utils";
import type { Media } from "@/lib/types";
import Photo from "@/components/Photo";
import Icon, { type IconName } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const revalidate = 60;
export const metadata: Metadata = pageMetadata({
  title: "About Greenfield XYZ PG | Student & Professional Accommodation",
  description:
    "Learn about our clean, furnished paying guest accommodation for students and working professionals with transparent pricing and direct owner support.",
  path: "/about",
});

const PLACEHOLDER_PG_NAME = "Greenfield XYZ PG";

const points: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "home",
    title: "Who it is for",
    text: "Students and working professionals, with dedicated accommodation options for boys, girls, and co-living.",
  },
  {
    icon: "search",
    title: "Transparent rooms & pricing",
    text: "Single, double, and triple-sharing rooms with rent, security deposit, and included facilities shown upfront for each property.",
  },
  {
    icon: "housekeeping",
    title: "Comfort and cleanliness",
    text: "Well-lit, ventilated rooms with study desks, reliable Wi-Fi, and regular housekeeping. Visit in person and judge it for yourself.",
  },
  {
    icon: "chat",
    title: "Direct owner contact",
    text: "No middlemen or brokerage—you speak directly with the owner on WhatsApp, by phone, or through an enquiry.",
  },
];

const FALLBACK_BUILDING: Media = {
  id: "about-building",
  type: "image",
  url: "/images/pg-building.jpg",
  category: "Building",
  alt: "Exterior view of the PG residence building",
};

const FALLBACK_LOUNGE: Media = {
  id: "about-lounge",
  type: "image",
  url: "/gallery/common-lounge-dining.jpg",
  category: "Common area",
  alt: "Bright co-living common lounge and shared dining area",
};

export default async function About() {
  const [site, properties] = await Promise.all([getSite(), getProperties()]);
  const mainPhoto = properties.map(cover).find(Boolean) ?? FALLBACK_LOUNGE;
  const secondaryPhoto =
    properties.flatMap((p) => p.media).find((m) => m.type === "image" && !m.url.endsWith(".svg") && m.url !== mainPhoto.url && m.category === "Common area")
    ?? FALLBACK_BUILDING;

  const rents = properties.map((p) => startingRent(p)).filter((r): r is number => r !== null);
  const lowestRent = rents.length ? Math.min(...rents) : null;

  return (
    <div className="wrap pt-6 pb-6 sm:pt-8">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About Us", path: "/about" }])} />
      {/* Mint editorial header matching site theme */}
      <section className="rounded-[2rem] bg-mint p-6 shadow-soft sm:p-9">
        <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-brand">
          Our Story &amp; Standards
        </span>
        <h1 className="h-page mt-3 max-w-2xl">About Greenfield XYZ PG</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed whitespace-pre-line text-muted sm:text-lg">
          {site.about || `${PLACEHOLDER_PG_NAME} provides paying guest accommodation for students and working professionals who want a clean, comfortable place to live away from home.`}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/85 px-4 py-3.5">
            <p className="text-xs font-semibold text-muted">Listed residences</p>
            <p className="mt-0.5 text-xl font-extrabold text-ink">{properties.length || 3} Properties</p>
          </div>
          <div className="rounded-2xl bg-white/85 px-4 py-3.5">
            <p className="text-xs font-semibold text-muted">Monthly rent</p>
            <p className="mt-0.5 text-xl font-extrabold text-brand">
              {lowestRent ? `From ${inr(lowestRent)}` : "On enquiry"}
            </p>
          </div>
          <div className="rounded-2xl bg-white/85 px-4 py-3.5">
            <p className="text-xs font-semibold text-muted">Room options</p>
            <p className="mt-0.5 text-xl font-extrabold text-ink">Single · Double · Triple</p>
          </div>
        </div>
      </section>

      {/* Visual showcase + key principles */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-ivory shadow-soft">
            <Photo media={mainPhoto} sizes="(min-width: 1024px) 42vw, 100vw" priority />
          </div>
          <div className="aspect-[16/10] overflow-hidden rounded-3xl bg-ivory shadow-soft">
            <Photo media={secondaryPhoto} sizes="(min-width: 1024px) 42vw, 100vw" />
          </div>
        </div>

        <div className="lg:col-span-7">
          <dl className="grid gap-4">
            {points.map((pt) => (
              <div key={pt.title} className="flex gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-olive text-brand">
                  <Icon name={pt.icon} className="size-5" />
                </span>
                <div>
                  <dt className="text-base font-bold text-ink">{pt.title}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted">{pt.text}</dd>
                </div>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/explore" className="btn-primary">Explore PGs</Link>
            <Link href="/contact" className="btn-ghost">Contact the owner</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
