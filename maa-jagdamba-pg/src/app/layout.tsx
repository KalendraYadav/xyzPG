import type { Metadata, Viewport } from "next";
import "@fontsource-variable/figtree";
import "./globals.css";
import { BottomNav, Header, PublicOnly } from "@/components/Chrome";
import Footer from "@/components/Footer";
import { getReviews, getSite } from "@/lib/data";
import Reviews from "@/components/Reviews";

export const revalidate = 60;
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Maa Jagdamba PG | PG accommodation for students and working professionals", template: "%s | Maa Jagdamba PG" },
  description: "Comfortable and affordable PG accommodation for boys and girls. Compare rooms, rent and facilities, and contact the owner directly.",
  openGraph: { siteName: "Maa Jagdamba PG", type: "website", locale: "en_IN" },
};
export const viewport: Viewport = { themeColor: "#fbfdf3" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [site, reviews] = await Promise.all([getSite(), getReviews()]);
  return (
    <html lang="en-IN">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <PublicOnly>
          <Reviews reviews={reviews} />
          <Footer site={site} />
        </PublicOnly>
        <BottomNav />
      </body>
    </html>
  );
}
