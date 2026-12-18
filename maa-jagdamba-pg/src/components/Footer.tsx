import Link from "next/link";
import type { Site } from "@/lib/types";
import { enquiryMessage, waLink, waNumber } from "@/lib/utils";
import { Logo } from "./Chrome";
import Icon from "./Icon";
import DevCredit from "./DevCredit";

const NAV_COLUMNS = [
  {
    title: "Explore",
    links: [
      ["All PGs", "/explore"],
      ["Single Rooms", "/explore?sharing=1"],
      ["Twin Sharing", "/explore?sharing=2"],
      ["Facilities", "/facilities"],
    ],
  },
  {
    title: "Residence",
    links: [
      ["About Us", "/about"],
      ["Blog", "/blog"],
      ["Saved PGs", "/saved"],
      ["Compare", "/compare"],
    ],
  },
  {
    title: "Support",
    links: [
      ["Contact Us", "/contact"],
      ["Send an Enquiry", "/contact#enquiry-box"],
      ["Available Rooms", "/explore?open=1"],
    ],
  },
] as const;

export default function Footer({ site }: { site: Site }) {
  const wa = waLink(site.whatsapp, enquiryMessage());
  const phoneDigits = waNumber(site.phone);

  return (
    <footer className="cv-auto mt-8 overflow-hidden rounded-t-[2rem] bg-mint pt-10 pb-28 sm:rounded-t-[2.5rem] sm:pt-14 lg:pb-0">
      <div className="wrap">
        {/* Monumental faded brand wordmark */}
        <div
          aria-hidden="true"
          className="select-none bg-gradient-to-b from-[#0b3b17] via-[#187a30]/80 to-[#d6f5dc]/15 bg-clip-text text-center text-[clamp(2.9rem,13vw,10.25rem)] leading-[0.88] font-extrabold tracking-[-0.045em] text-transparent"
        >
          mypg.com
        </div>

        {/* Organized brand summary + 3 structured link columns */}
        <div className="mt-8 grid gap-10 border-t border-brand/15 pt-10 pb-10 lg:mt-10 lg:grid-cols-12">
          <div className="flex flex-col items-start lg:col-span-5">
            <Logo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              Comfortable, well-maintained PG accommodation for students and working professionals.
            </p>

            {(site.address || phoneDigits) && (
              <div className="mt-3 space-y-1 text-xs text-muted">
                {site.address && <p>{site.address}</p>}
                {phoneDigits && (
                  <p>
                    <a href={`tel:+${phoneDigits}`} className="font-semibold text-ink hover:text-brand">
                      {site.phone}
                    </a>
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link href="/contact" className="btn-primary btn-sm min-h-10 px-5">
                Book a Visit
              </Link>
              {wa ? (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost btn-sm min-h-10 px-4"
                >
                  <Icon name="chat" className="size-4 text-brand" />
                  WhatsApp
                </a>
              ) : (
                <Link href="/explore" className="btn-ghost btn-sm min-h-10 px-4">
                  Explore Rooms
                </Link>
              )}
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <h2 className="sr-only">Footer navigation</h2>
            {NAV_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-bold tracking-wider text-brand-dark uppercase">{col.title}</h3>
                <ul className="mt-3.5 space-y-2.5 text-sm font-medium text-ink/85">
                  {col.links.map(([label, href]) => (
                    <li key={href}>
                      <Link href={href} className="transition-colors hover:text-brand">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-brand/15 py-5 text-xs text-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} mypg.com · All rights reserved.</p>
          <DevCredit variant="footer" />
        </div>
      </div>
    </footer>
  );
}
