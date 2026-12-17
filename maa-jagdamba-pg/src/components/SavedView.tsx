"use client";
import Link from "next/link";
import type { Property } from "@/lib/types";
import { FACILITIES, GENDER, SHARING, acLabel, sortRooms, availability, inr, startingRent } from "@/lib/utils";
import { useSaved } from "./SaveButton";
import PropertyCard from "./PropertyCard";

export function SavedList({ properties, whatsapp }: { properties: Property[]; whatsapp: string }) {
  const { saved } = useSaved();
  if (saved === null) return <p className="text-muted">Loading your saved list…</p>;
  const list = properties.filter((p) => saved.includes(p.id));
  if (!list.length) return (
    <div className="panel py-12 text-center">
      <p className="font-bold">Nothing saved yet.</p>
      <p className="mt-1 text-muted">Tap the heart on a property to keep it here on this device.</p>
      <Link href="/explore" className="btn-primary mt-5">Explore PGs</Link>
    </div>
  );
  return (
    <>
      {list.length > 1 && <Link href="/compare" className="btn-primary mb-5">Compare saved PGs</Link>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} whatsapp={whatsapp} />)}</div>
    </>
  );
}

export function CompareTable({ properties }: { properties: Property[] }) {
  const { saved, toggle } = useSaved();
  if (saved === null) return <p className="text-muted">Loading…</p>;
  const list = properties.filter((p) => saved.includes(p.id));
  if (list.length < 2) return (
    <div className="panel py-12 text-center">
      <p className="font-bold">Save at least two properties to compare them.</p>
      <Link href="/explore" className="btn-primary mt-5">Explore PGs</Link>
    </div>
  );
  const rooms = [1, 2, 3, 4].filter((s) => list.some((p) => p.rooms.some((r) => r.sharing === s)));
  const facilities = Object.keys(FACILITIES).filter((f) => list.some((p) => p.facilities.includes(f)));
  const rows: [string, (p: Property) => string][] = [
    ["For", (p) => GENDER[p.gender]],
    ["Location", (p) => [p.area, p.city].filter(Boolean).join(", ")],
    ["Starting rent", (p) => (startingRent(p) ? inr(startingRent(p)!) : "On enquiry")],
    ["Availability", (p) => availability(p).label],
    ...rooms.map((s): [string, (p: Property) => string] => [`${SHARING[s]} sharing`, (p) => {
      const found = sortRooms(p.rooms).filter((x) => x.sharing === s);
      return found.length ? found.map((r) => `${acLabel(r)}: ${r.rent ? inr(r.rent) : "on enquiry"}`).join(", ") : "Not offered";
    }]),
    ...facilities.map((f): [string, (p: Property) => string] => [FACILITIES[f].label, (p) => (p.facilities.includes(f) ? "Yes" : "Not listed")]),
  ];
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white" tabIndex={0} role="region" aria-label="Comparison table">
      <table className="w-full text-left text-sm">
        <thead><tr>
          <td className="p-3" />
          {list.map((p) => (
            <th key={p.id} scope="col" className="min-w-40 p-3 align-top">
              <Link href={`/pg/${p.slug}`} className="text-base font-bold">{p.name}</Link>
              <button onClick={() => toggle(p.id)} className="block py-1 text-xs font-semibold text-muted underline">Remove</button>
            </th>
          ))}
        </tr></thead>
        <tbody>{rows.map(([label, get]) => (
          <tr key={label} className="border-t border-line">
            <th scope="row" className="p-3 font-semibold text-muted">{label}</th>
            {list.map((p) => <td key={p.id} className="p-3">{get(p)}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
