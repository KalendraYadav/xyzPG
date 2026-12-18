import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProperties, getSite } from "@/lib/data";
import { FACILITIES, GENDER, SHARING, roomName, sortRooms, availability, cover, enquiryMessage, photosOf, inr, isHttps, mapsEmbed, mapsLink, startingRent, waLink } from "@/lib/utils";
import Gallery from "@/components/Gallery";
import SaveButton from "@/components/SaveButton";
import Icon, { type IconName } from "@/components/Icon";
import CardPhotos from "@/components/CardPhotos";
import JsonLd from "@/components/JsonLd";
import { DEFAULT_OG_IMAGE, SITE_NAME, breadcrumbJsonLd, propertyJsonLd } from "@/lib/seo";

export const revalidate = 60;
export async function generateStaticParams() {
  return (await getProperties()).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getProperties()).find((p) => p.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find((await params).slug);
  if (!p) return { title: "Property not found" };
  const image = cover(p)?.url || DEFAULT_OG_IMAGE;
  const location = [p.area, p.city].filter(Boolean).join(", ");
  const title = `${p.name}${location ? `, ${location}` : ""}`;
  const description = p.summary || `${GENDER[p.gender]} PG accommodation in ${location || "Greater Noida"}. Compare rooms, monthly rent, and facilities.`;
  return {
    title,
    description,
    alternates: { canonical: `/pg/${p.slug}` },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      url: `/pg/${p.slug}`,
      title,
      description,
      images: (isHttps(image) || image.startsWith("/")) ? [{ url: image, alt: p.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: (isHttps(image) || image.startsWith("/")) ? [image] : undefined,
    },
  };
}

function Section({ title, tone = "bg-white shadow-soft", children }: { title: string; tone?: string; children: React.ReactNode }) {
  return <section className={`reveal mt-4 rounded-[1.75rem] p-5 sm:p-6 ${tone}`}><h2 className="mb-3 text-xl font-semibold">{title}</h2>{children}</section>;
}

export default async function PropertyPage({ params }: Props) {
  const [p, site] = await Promise.all([find((await params).slug), getSite()]);
  if (!p) notFound();
  const wa = waLink(site.whatsapp, enquiryMessage(p.name));
  const maps = mapsLink(p);
  const embed = mapsEmbed(p);
  const rent = startingRent(p);
  const status = availability(p);
  const enquire = `/contact?pg=${p.slug}`;
  const rooms = photosOf(p).filter((m) => m.category === "Room");
  const roomPhotos = rooms.length ? rooms : photosOf(p);
  const actions = (
    <>
      {wa
        ? <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1"><Icon name="chat" />Chat on WhatsApp</a>
        : <Link href={enquire} className="btn-primary flex-1">Send an enquiry</Link>}
      {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className="btn-ghost flex-1"><Icon name="pin" />Get Directions</a>}
    </>
  );

  return (
    <div className="wrap pb-28 sm:pt-5 lg:pb-0">
      <JsonLd data={[
        propertyJsonLd(p),
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Explore PGs", path: "/explore" },
          { name: p.name, path: `/pg/${p.slug}` },
        ]),
      ]} />
      <nav aria-label="Breadcrumb" className="mb-4 hidden text-sm text-muted sm:block"><Link href="/explore">Explore PGs</Link> / <span className="text-ink">{p.name}</span></nav>
      <Gallery media={p.media} coverId={p.cover_id} name={p.name} />
      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        <div className="min-w-0">
          <div className="flex animate-rise items-start justify-between gap-3 rounded-[1.75rem] bg-mint p-5 sm:p-6">
            <div className="min-w-0">
              <h1 className="h-page">{p.name}</h1>
              <p className="mt-2 flex gap-1.5 text-sm"><Icon name="pin" className="size-5 shrink-0" />{[p.address, p.area, p.city].filter(Boolean).join(", ")}</p>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm font-bold">
                <span className="rounded-full bg-lemon px-3 py-1">{GENDER[p.gender]} PG</span>
                <span className={status.open ? "text-brand" : "text-danger"}>{status.label}</span>
              </p>
              <p className="mt-3 lg:hidden">{rent ? <><b className="text-3xl text-brand">{inr(rent)}</b> <span className="text-muted">per month onwards</span></> : <b>Rent on enquiry</b>}</p>
            </div>
            <SaveButton id={p.id} name={p.name} />
          </div>

          {p.facilities.length > 0 && (
            <Section title="Amenities" tone="bg-sky">
              <ul className="grid grid-cols-3 gap-x-2 gap-y-5 min-[425px]:grid-cols-4 sm:grid-cols-6">
                {p.facilities.map((f) => (
                  <li key={f} className="text-center">
                    <span className="mx-auto grid size-14 place-items-center rounded-full bg-white"><Icon name={f as IconName} className="size-7" /></span>
                    <span className="mt-1.5 block text-xs leading-tight font-medium">{FACILITIES[f]?.label ?? f}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {p.rooms.length > 0 && (
            <Section title="Check availability" tone="bg-blush">
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {sortRooms(p.rooms).map((r) => {
                  const kind = roomName(r);
                  const preferred = `${SHARING[r.sharing]} sharing`;
                  const choose = waLink(site.whatsapp, `Hello, I am interested in a ${kind} room at ${p.name}. Is it available?`);
                  const full = r.total > 0 && r.available === 0;
                  return (
                    <li key={kind} className="card group flex min-w-0 flex-col">
                      <div className="aspect-[16/10] overflow-hidden rounded-[1.35rem]"><CardPhotos images={roomPhotos} label={`${p.name} rooms`} arrows /></div>
                      <div className="px-2 pt-3">
                        <h3 className="text-lg font-semibold">{kind}</h3>
                        <p className="text-sm text-muted">{r.total === 0 ? "Ask for availability" : full ? "Fully occupied" : `${r.available} of ${r.total} rooms available`}{" · "}{r.deposit ? `Deposit ${inr(r.deposit)}` : "Deposit: please ask"}</p>
                      </div>
                      {p.facilities.length > 0 && <p className="scroller -mx-2.5 mt-3 bg-mint px-4 py-2.5 text-sm whitespace-nowrap">{p.facilities.map((f) => FACILITIES[f]?.label ?? f).join("  •  ")}</p>}
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 px-2 pt-3 pb-1">
                        <p>
                          {r.rent ? <><b className="block text-xl text-brand">{inr(r.rent)}</b><span className="block text-xs text-muted">per month</span></> : <b className="text-brand">Rent on enquiry</b>}
                          <Link href={`${enquire}&room=${encodeURIComponent(preferred)}`} className="block py-1 text-sm font-bold text-danger">{full ? "Join the waiting list" : "Check availability"}</Link>
                        </p>
                        {choose
                          ? <a href={choose} target="_blank" rel="noopener noreferrer" className="btn-primary shrink-0 !px-5">Select Room</a>
                          : <Link href={`${enquire}&room=${encodeURIComponent(preferred)}`} className="btn-primary shrink-0 !px-5">Select Room</Link>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Section>
          )}
          {p.description && <Section title="About this property"><p className="whitespace-pre-line text-muted">{p.description}</p></Section>}
          {p.food && <Section title="Food"><p className="whitespace-pre-line text-muted">{p.food}</p></Section>}
          {p.rules.length > 0 && <Section title="House rules"><ul className="list-disc space-y-1 pl-5 text-muted">{p.rules.map((r) => <li key={r}>{r}</li>)}</ul></Section>}
          {(p.landmarks.length > 0 || embed || maps) && (
            <Section title="Location and nearby places">
              {p.landmarks.length > 0 && (
                <ul className="mb-5 grid gap-x-8 sm:grid-cols-2">
                  {p.landmarks.map((l) => (
                    <li key={l.name} className="flex justify-between gap-3 border-b border-line py-3">
                      <span><span className="block font-semibold">{l.name}</span><span className="text-sm text-muted">{l.type}</span></span>
                      <span className="shrink-0 text-sm font-semibold">{l.distance}</span>
                    </li>
                  ))}
                </ul>
              )}
              {embed && <iframe src={embed} title={`Map showing ${p.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full rounded-2xl border border-line" />}
              {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-4"><Icon name="pin" />Get Directions</a>}
            </Section>
          )}
          {p.extra && <Section title="Additional information"><p className="whitespace-pre-line text-muted">{p.extra}</p></Section>}
        </div>

        <aside className="hidden lg:block">
          <div className="card sticky top-24 !p-6">
            {rent ? <><p className="text-sm text-muted">Starting from</p><p className="text-3xl font-extrabold">{inr(rent)}<span className="text-base font-medium text-muted"> / month</span></p></> : <p className="text-xl font-bold">Rent on enquiry</p>}
            <p className={`mt-1 text-sm font-semibold ${status.open ? "text-brand" : "text-muted"}`}>{status.label}</p>
            <div className="mt-5 flex flex-col gap-2.5">{actions}</div>
            {wa && <Link href={enquire} className="mt-3 block py-2 text-center text-sm font-semibold text-brand">Or send an enquiry</Link>}
          </div>
        </aside>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 rounded-t-3xl bg-white p-3 shadow-[0_-8px_24px_rgb(20_70_30/0.12)] pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden [&_a]:!px-3 [&_a]:text-sm min-[375px]:[&_a]:!px-5 min-[375px]:[&_a]:text-base">{actions}</div>
    </div>
  );
}
