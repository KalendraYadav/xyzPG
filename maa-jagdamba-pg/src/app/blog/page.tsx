import Link from "next/link";
import type { Metadata } from "next";
import { getPosts } from "@/lib/data";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const revalidate = 60;
export const metadata: Metadata = pageMetadata({
  title: "PG Living Guides & Greater Noida Stay Checklists",
  description:
    "Practical guides on choosing a PG in Greater Noida: property visit checklist, security deposit rules, AC vs non-AC costs, and sharing options.",
  path: "/blog",
});

export default async function Blog() {
  const posts = await getPosts();
  return (
    <div className="wrap pt-8 pb-6">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }])} />
      <h1 className="h-page">Blog</h1>
      <p className="mt-2 max-w-2xl text-muted">Practical guides for finding and living in a PG.</p>
      {posts.length === 0 && <p className="panel mt-6">No articles yet.</p>}
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p, i) => (
          <li key={p.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 6) * 80}ms` }}>
            <Link href={`/blog/${p.slug}`} className="card flex h-full flex-col !p-6 transition-[translate] duration-300 hover:-translate-y-1.5">
              <h2 className="text-xl font-semibold">{p.title}</h2>
              <p className="mt-2 text-muted">{p.excerpt}</p>
              <span className="mt-auto pt-4 font-bold text-brand">Read article →</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
