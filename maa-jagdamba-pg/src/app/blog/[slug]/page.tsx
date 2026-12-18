import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPosts } from "@/lib/data";
import JsonLd from "@/components/JsonLd";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, breadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 60;
export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}
type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getPosts()).find((p) => p.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await find((await params).slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      locale: "en_IN",
      url: `/blog/${post.slug}`,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.published_at,
      images: [{ url: DEFAULT_OG_IMAGE, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

/** Plain text only: "## " starts a heading, "- " a bullet. No HTML is ever injected. */
function Body({ text }: { text: string }) {
  return text.split(/\n\s*\n/).map((block, i) => {
    const lines = block.trim().split("\n");
    const heading = lines[0].startsWith("## ") ? lines.shift()!.slice(3) : "";
    const bullets = lines.length > 0 && lines.every((l) => l.startsWith("- "));
    return (
      <div key={i}>
        {heading && <h2 className="mt-8 text-2xl font-semibold">{heading}</h2>}
        {bullets
          ? <ul className="mt-3 list-disc space-y-1.5 pl-5">{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>
          : lines.length > 0 && <p className="mt-3 whitespace-pre-line">{lines.join("\n")}</p>}
      </div>
    );
  });
}

export default async function Article({ params }: Props) {
  const post = await find((await params).slug);
  if (!post) notFound();
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.published_at,
      dateModified: post.updated_at ?? post.published_at,
      url: `${SITE_URL}/blog/${post.slug}`,
      image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
      author: { "@type": "Organization", name: SITE_NAME },
    },
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
      { name: post.title, path: `/blog/${post.slug}` },
    ]),
  ];
  return (
    <article className="wrap max-w-3xl pt-8 pb-6">
      <JsonLd data={ld} />
      <Link href="/blog" className="text-sm font-semibold text-muted">← All articles</Link>
      <h1 className="h-page mt-3">{post.title}</h1>
      <p className="mt-2 text-sm text-muted">{new Date(post.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}</p>
      <div className="mt-4 text-lg leading-relaxed"><Body text={post.body} /></div>
      <div className="mt-10 rounded-[2rem] bg-mint p-6">
        <p className="text-xl font-semibold">Looking for a PG?</p>
        <Link href="/explore" className="btn-primary mt-3">Search available rooms</Link>
      </div>
    </article>
  );
}
