import type { Metadata } from "next";
import Explorer from "@/components/Explorer";
import JsonLd from "@/components/JsonLd";
import { getProperties, getSite } from "@/lib/data";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const revalidate = 60;
export const metadata: Metadata = pageMetadata({
  title: "Explore Boys, Girls & Co-Living PGs in Greater Noida",
  description:
    "Filter Greater Noida PG accommodation by sector, boys or girls stay, monthly rent, AC or non-AC, and single, double, or triple sharing.",
  path: "/explore",
  keywords: ["Boys PG in Greater Noida", "Girls PG in Greater Noida", "PG rooms Greater Noida"],
});

export default async function ExplorePage() {
  const [properties, site] = await Promise.all([getProperties(), getSite()]);
  return (
    <div className="wrap pt-8">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Explore PGs", path: "/explore" }])} />
      <h1 className="h-page mb-5 text-center lg:text-left">Explore PGs</h1>
      <Explorer properties={properties} whatsapp={site.whatsapp} />
    </div>
  );
}
