import type { Metadata } from "next";
import { CompareTable } from "@/components/SavedView";
import { getProperties } from "@/lib/data";

export const revalidate = 60;
export const metadata: Metadata = { title: "Compare PGs", robots: { index: false } };
export default async function Compare() {
  return <div className="wrap pt-8"><h1 className="h-page mb-5">Compare PGs</h1><CompareTable properties={await getProperties()} /></div>;
}
