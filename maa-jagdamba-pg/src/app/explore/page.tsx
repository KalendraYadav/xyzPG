import { Suspense } from "react";
import type { Metadata } from "next";
import Explorer from "@/components/Explorer";
import { getProperties, getSite } from "@/lib/data";

export const revalidate = 60;
export const metadata: Metadata = { title: "Explore PGs", alternates: { canonical: "/explore" } };

export default async function ExplorePage() {
  const [properties, site] = await Promise.all([getProperties(), getSite()]);
  return (
    <div className="wrap pt-8">
      <h1 className="h-page mb-5 text-center lg:text-left">Explore PGs</h1>
      <Suspense fallback={<p className="panel text-muted">Loading properties…</p>}>
        <Explorer properties={properties} whatsapp={site.whatsapp} />
      </Suspense>
    </div>
  );
}
