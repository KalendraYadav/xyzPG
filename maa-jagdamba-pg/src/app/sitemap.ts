import type { MetadataRoute } from "next";
import { getPosts, getProperties } from "@/lib/data";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [properties, posts] = await Promise.all([getProperties(), getPosts()]);
  return ["", "/explore", "/about", "/facilities", "/blog", "/contact", ...posts.map((p) => `/blog/${p.slug}`), ...properties.map((p) => `/pg/${p.slug}`)].map((path) => ({ url: base + path }));
}
