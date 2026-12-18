import type { Metadata } from "next";
import type { Property, Site } from "./types";
import { FACILITIES, GENDER, isHttps, startingRent, waNumber } from "./utils";

export const SITE_NAME = "Maa Jagdamba PG";
const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
  "http://localhost:3000";
export const SITE_URL = (/^https?:\/\//i.test(rawSiteUrl) ? rawSiteUrl : `https://${rawSiteUrl}`).replace(/\/+$/, "");
export const DEFAULT_OG_IMAGE = "/gallery/twin-study-room.jpg";

export function pageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = "Furnished PG bedroom with study desks at Maa Jagdamba PG",
  keywords,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const canonical = path.startsWith("/") ? path : `/${path}`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      url: canonical,
      title,
      description,
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function siteJsonLd(site: Site) {
  const phone = waNumber(site.phone);
  const business: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
    areaServed: {
      "@type": "City",
      name: "Greater Noida",
    },
  };
  if (phone) business.telephone = `+${phone}`;
  if (site.email) business.email = site.email;
  if (site.address) business.address = { "@type": "PostalAddress", streetAddress: site.address, addressLocality: "Greater Noida", addressCountry: "IN" };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/explore?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return [business, website];
}

export function propertyJsonLd(p: Property) {
  const rent = startingRent(p);
  const images = p.media
    .filter((m) => m.type === "image")
    .slice(0, 4)
    .map((m) => (isHttps(m.url) ? m.url : `${SITE_URL}${m.url}`));

  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: p.name,
    url: `${SITE_URL}/pg/${p.slug}`,
    description: p.summary || p.description || `${GENDER[p.gender]} PG accommodation in ${[p.area, p.city].filter(Boolean).join(", ")}`,
  };
  if (images.length) ld.image = images;
  if (p.area || p.city || p.address) {
    ld.address = {
      "@type": "PostalAddress",
      ...(p.address ? { streetAddress: p.address } : {}),
      ...(p.area || p.city ? { addressLocality: [p.area, p.city].filter(Boolean).join(", ") } : {}),
      addressCountry: "IN",
    };
  }
  if (p.facilities.length) {
    ld.amenityFeature = p.facilities.map((f) => ({
      "@type": "LocationFeatureSpecification",
      name: FACILITIES[f]?.label ?? f,
      value: true,
    }));
  }
  if (rent) {
    ld.priceRange = `₹${rent.toLocaleString("en-IN")}+ / month`;
  }
  return ld;
}
