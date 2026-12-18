import type { MetadataRoute } from "next";
import { getPosts, getProperties } from "@/lib/data";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [properties, posts] = await Promise.all([getProperties(), getPosts()]);
  const now = new Date();
  const staticPages: [string, MetadataRoute.Sitemap[number]["changeFrequency"], number][] = [
    ["", "weekly", 1.0],
    ["/explore", "daily", 0.9],
    ["/facilities", "weekly", 0.8],
    ["/about", "monthly", 0.8],
    ["/contact", "monthly", 0.8],
    ["/blog", "weekly", 0.7],
  ];
  return [
    ...staticPages.map(([path, changeFrequency, priority]) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    })),
    ...properties.map((p) => ({
      url: `${SITE_URL}/pg/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : new Date(p.published_at),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
