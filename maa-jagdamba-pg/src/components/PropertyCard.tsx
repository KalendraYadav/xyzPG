import Link from "next/link";
import type { Property } from "@/lib/types";
import { GENDER, availability, enquiryMessage, inr, mapsLink, photosOf, sharingLabel, startingRent, waLink } from "@/lib/utils";
import CardPhotos from "./CardPhotos";
import SaveButton from "./SaveButton";
import Icon from "./Icon";

export default function PropertyCard({ p, whatsapp }: { p: Property; whatsapp: string }) {
  const rent = startingRent(p);
  const status = availability(p);
  const wa = waLink(whatsapp, enquiryMessage(p.name));
  const maps = mapsLink(p);
  return (
    <article className="card group flex h-full flex-col transition-[translate] duration-300 hover:-translate-y-1.5">
      <div className="relative aspect-[3/2] overflow-hidden rounded-[1.35rem]">
        <CardPhotos images={photosOf(p)} href={`/pg/${p.slug}`} label={p.name} />
        <span className="absolute top-0 right-0 rounded-bl-2xl bg-lemon px-3.5 py-1.5 text-sm font-bold">{GENDER[p.gender]}</span>
        <div className="absolute top-2.5 left-2.5"><SaveButton id={p.id} name={p.name} /></div>
      </div>
      <div className="flex flex-1 flex-col px-2 pt-3 pb-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-xl font-semibold"><Link href={`/pg/${p.slug}`}>{p.name}</Link></h3>
            <p className="text-sm text-muted">{[p.area, p.city].filter(Boolean).join(", ")}</p>
          </div>
          <p className="shrink-0 text-right">
            {rent ? <><span className="text-xl font-bold text-brand">{inr(rent)}</span><span className="block text-xs text-muted">per month</span></> : <span className="text-sm font-semibold text-brand">Ask rent</span>}
          </p>
        </div>
        <p className="mt-2 text-sm">{sharingLabel(p)}</p>
        <p className={`text-sm font-semibold ${status.open ? "text-brand" : "text-danger"}`}>{status.label}</p>
        <div className="mt-auto flex gap-2 pt-3">
          <Link href={`/pg/${p.slug}`} className="btn-primary btn-sm flex-1">View details</Link>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-round !size-10" aria-label={`WhatsApp enquiry for ${p.name}`}><Icon name="chat" /></a>}
          {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className="btn-round !size-10" aria-label={`View location of ${p.name}`}><Icon name="pin" /></a>}
        </div>
      </div>
    </article>
  );
}
