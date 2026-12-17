"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "./Icon";

const links = [["/", "Home"], ["/about", "About Us"], ["/explore", "Explore PGs"], ["/facilities", "Facilities"], ["/blog", "Blog"], ["/contact", "Contact"]] as const;

export function Logo({ text = "mypg.com" }: { text?: string }) {
  return (
    <span className="flex items-center gap-2.5 font-extrabold tracking-tight">
      <span className="grid size-9 place-items-center rounded-full bg-brand text-sm text-white" aria-hidden="true">MP</span>
      <span>{text}</span>
    </span>
  );
}

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  if (path.startsWith("/admin")) return null;
  return (
    <header className={`sticky top-0 z-30 ${path === "/" ? "bg-mint" : "bg-paper"}`}>
      <div className="wrap flex h-16 items-center justify-between">
        <Link href="/"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-5 lg:flex xl:gap-7">
          {links.map(([href, text]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className={`text-sm font-semibold ${path === href ? "text-brand" : "text-muted hover:text-ink"}`}>{text}</Link>
          ))}
          <Link href="/explore" className="btn-primary btn-sm">Find Your Room</Link>
        </nav>
        <button className="btn-round lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Menu">
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Menu" className="wrap flex animate-rise flex-col border-t border-line pb-4 lg:hidden">
          {links.map(([href, text]) => <Link key={href} href={href} className="border-b border-line py-3.5 font-semibold">{text}</Link>)}
          <Link href="/explore" className="btn-primary mt-4">Find Your Room</Link>
        </nav>
      )}
    </header>
  );
}

const tabs = [["/", "Home", "home"], ["/explore", "Explore", "search"], ["/saved", "Saved", "heart"], ["/contact", "Contact", "phone"]] as const;

export function BottomNav() {
  const path = usePathname();
  // Property pages use their own WhatsApp / Directions bar instead.
  if (path.startsWith("/admin") || path.startsWith("/pg/")) return null;
  return (
    <>
      <div className="h-24 lg:hidden" />
      <nav aria-label="Quick navigation" className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 grid grid-cols-4 gap-1 rounded-full bg-white p-1.5 shadow-[0_8px_30px_rgb(20_70_30/0.18)] lg:hidden">
        {tabs.map(([href, text, icon]) => {
          const on = path === href;
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[0.7rem] font-semibold transition-colors duration-300 ${on ? "bg-olive text-brand" : "text-muted"}`}>
              <Icon name={icon} className="size-6" />{text}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function PublicOnly({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/admin") ? null : <>{children}</>;
}
