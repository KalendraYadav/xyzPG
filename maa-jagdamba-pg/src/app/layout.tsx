import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const figtree = localFont({
  src: "../../node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2",
  weight: "300 900",
  style: "normal",
  display: "swap",
  variable: "--font-figtree",
});
import { BottomNav, Header, PublicOnly } from "@/components/Chrome";
import Footer from "@/components/Footer";
import { getReviews, getSite } from "@/lib/data";
import Reviews from "@/components/Reviews";
import JsonLd from "@/components/JsonLd";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, siteJsonLd } from "@/lib/seo";

export const revalidate = 60;
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Maa Jagdamba PG | PG Accommodation in Greater Noida",
    template: "%s | Maa Jagdamba PG",
  },
  description:
    "Comfortable and affordable paying guest (PG) accommodation in Greater Noida for boys, girls, and working professionals. Compare rooms, rent, and facilities with direct owner contact.",
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "en_IN",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Furnished PG room with study desks at Maa Jagdamba PG" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [DEFAULT_OG_IMAGE],
  },
};
export const viewport: Viewport = { themeColor: "#fbfdf3" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [site, reviews] = await Promise.all([getSite(), getReviews()]);
  return (
    <html lang="en-IN" className={figtree.variable}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <PublicOnly>
          <JsonLd data={siteJsonLd(site)} />
          <Reviews reviews={reviews} />
          <Footer site={site} />
        </PublicOnly>
        <BottomNav />
      </body>
    </html>
  );
}
