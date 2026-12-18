import { createClient } from "@supabase/supabase-js";
import siteJson from "../../content/site.json";
import propertiesJson from "../../content/properties.json";
import blogJson from "../../content/blog.json";
import reviewsJson from "../../content/reviews.json";
import { demoProperties, demoReviews, demoSite } from "./demo";
import { hasSupabase } from "./supabase";
import type { Post, Property, Review, Site } from "./types";

export const isDemo = process.env.NEXT_PUBLIC_DEMO === "1";
const emptySite = siteJson as Site;

const db = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 60 } }) },
  });

export async function getProperties(): Promise<Property[]> {
  if (isDemo) return demoProperties;
  if (!hasSupabase) {
    const local = (propertiesJson as unknown as Property[]).filter((p) => p.published);
    return local.length ? local : demoProperties;
  }
  const { data, error } = await db().from("properties").select("*").eq("published", true).order("name");
  if (error) throw new Error("Could not load properties: " + error.message);
  return data as Property[];
}

export async function getSite(): Promise<Site> {
  if (isDemo) return demoSite;
  if (!hasSupabase) return emptySite;
  const { data, error } = await db().from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (error) throw new Error("Could not load site settings: " + error.message);
  return { ...emptySite, ...(data?.data as Partial<Site>) };
}

export async function getPosts(): Promise<Post[]> {
  if (isDemo || !hasSupabase) return (blogJson as Post[]).filter((p) => p.published);
  const { data, error } = await db().from("posts").select("*").eq("published", true).order("published_at", { ascending: false });
  if (error) {
    console.error("Could not load blog posts:", error.message);
    return [];
  }
  return data as Post[];
}

export async function getReviews(): Promise<Review[]> {
  if (isDemo) return demoReviews;
  if (!hasSupabase) {
    const local = (reviewsJson as Review[]).filter((r) => r.approved);
    return local.length ? local : demoReviews;
  }
  const { data, error } = await db().from("reviews").select("*").eq("approved", true).order("created_at", { ascending: false }).limit(200);
  if (error) {
    console.error("Could not load reviews:", error.message);
    return [];
  }
  return data as Review[];
}
