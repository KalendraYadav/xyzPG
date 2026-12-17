import type { Metadata } from "next";
import { SavedList } from "@/components/SavedView";
import { getProperties, getSite } from "@/lib/data";

export const revalidate = 60;
export const metadata: Metadata = { title: "Saved PGs", robots: { index: false } };
export default async function Saved() {
  const [properties, site] = await Promise.all([getProperties(), getSite()]);
  return <div className="wrap pt-8"><h1 className="h-page mb-5">Saved PGs</h1><SavedList properties={properties} whatsapp={site.whatsapp} /></div>;
}
