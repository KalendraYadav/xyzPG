import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getProperties, getSite } from "@/lib/data";
import { enquiryMessage, mapsLink, waLink, waNumber } from "@/lib/utils";
import EnquiryForm from "@/components/EnquiryForm";
import Icon, { type IconName } from "@/components/Icon";
import SocialChannels from "@/components/SocialChannels";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const revalidate = 60;
export const metadata: Metadata = pageMetadata({
  title: "Contact & Visit Our PG Accommodation in Greater Noida",
  description:
    "Ask about room availability, monthly rent, meals, or schedule a walk-in visit directly with the PG owner in Greater Noida.",
  path: "/contact",
  image: "/images/pg-building.jpg",
  imageAlt: "PG residence building exterior",
});

export default async function Contact() {
  const [site, properties] = await Promise.all([getSite(), getProperties()]);
  const wa = waLink(site.whatsapp, enquiryMessage());
  const phoneDigits = waNumber(site.phone);

  const infoItems: { icon: IconName; label: string; value: string; href?: string }[] = [
    ...(phoneDigits ? [{ icon: "phone" as IconName, label: "Phone", value: site.phone, href: `tel:+${phoneDigits}` }] : []),
    ...(waNumber(site.whatsapp) ? [{ icon: "chat" as IconName, label: "WhatsApp", value: `+${waNumber(site.whatsapp)}`, href: wa }] : []),
    ...(site.email ? [{ icon: "pin" as IconName, label: "Email", value: site.email, href: `mailto:${site.email}` }] : []),
    { icon: "pin", label: "Address", value: site.address || "Walk-in visits open daily" },
    { icon: "home", label: "Visiting hours", value: site.hours || "10:00 AM – 7:00 PM" },
  ];

  const mappedProperties = properties.filter(mapsLink);

  return (
    <div className="wrap pt-5 pb-8 sm:pt-7">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />
      <section className="relative overflow-hidden rounded-[2rem] bg-[#07190c] shadow-soft ring-1 ring-brand/15 sm:rounded-[2.5rem]">
        {/* Static, un-jittered building photo backdrop framed to show full roofline, windows & trees */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [transform:translateZ(0)]">
          <Image
            src="/images/pg-building.jpg"
            alt=""
            width={515}
            height={690}
            priority
            sizes="(min-width: 1280px) 1152px, 100vw"
            className="size-full object-cover object-[center_26%] opacity-90 blur-[1.5px]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#051409]/72 via-[#082210]/40 to-[#051409]/56" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#051409]/55 via-transparent to-[#051409]/18" />
        </div>

        <div className="relative z-10 grid items-start gap-8 p-5 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-11">
          {/* Left column: concise contact info + 4 social icons */}
          <div className="flex flex-col gap-5 text-white lg:col-span-7">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-5xl">
                Contact us
              </h1>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-white/90 drop-shadow-sm sm:text-lg">
                Talk directly with the owner about room availability, rent, or a visit.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary min-h-11 px-6 shadow-soft">
                    <Icon name="chat" className="size-4" />
                    Chat on WhatsApp
                  </a>
                )}
                {phoneDigits && (
                  <a
                    href={`tel:+${phoneDigits}`}
                    className="btn min-h-11 border border-white/30 bg-white/15 px-6 text-white hover:border-white/50 hover:bg-white/25"
                  >
                    <Icon name="phone" className="size-4" />
                    Call Now
                  </a>
                )}
                <Link
                  href="/explore"
                  className="btn min-h-11 border border-white/30 bg-[#06180c]/40 px-6 text-white hover:border-white/55 hover:bg-white/20"
                >
                  <Icon name="search" className="size-4" />
                  Browse Rooms
                </Link>
              </div>
            </div>

            <dl className="divide-y divide-white/15 rounded-[1.5rem] border border-white/20 bg-[#06180c]/45 px-4 sm:px-5">
              {infoItems.map((item) => (
                <div key={item.label} className="flex items-center gap-3.5 py-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 bg-white/12 text-lemon">
                    <Icon name={item.icon} className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-mint/85">{item.label}</dt>
                    <dd className="text-sm font-semibold break-words text-white">
                      {item.href ? (
                        <a href={item.href} className="hover:text-lemon hover:underline">
                          {item.value}
                        </a>
                      ) : (
                        item.value
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <SocialChannels whatsappHref={wa || undefined} variant="glass" />

            {mappedProperties.length > 0 && (
              <section className="rounded-[1.5rem] border border-white/20 bg-[#06180c]/45 p-4 sm:p-5" aria-labelledby="visit-heading">
                <h2 id="visit-heading" className="text-base font-bold text-white">Visit a property</h2>
                <ul className="mt-2 divide-y divide-white/12">
                  {mappedProperties.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-4 py-2.5">
                      <span>
                        <span className="block text-sm font-semibold text-white">{p.name}</span>
                        <span className="text-xs text-white/75">{p.address || p.area}</span>
                      </span>
                      <a
                        href={mapsLink(p)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm shrink-0 border border-white/25 bg-white/12 text-white hover:border-brand hover:bg-brand"
                      >
                        Directions
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right column: Translucent enquiry form over the building backdrop */}
          <div id="enquiry-box" className="lg:col-span-5">
            <EnquiryForm options={properties.map(({ slug, name }) => ({ slug, name }))} whatsapp={site.whatsapp} variant="glass" />
          </div>
        </div>
      </section>
    </div>
  );
}
