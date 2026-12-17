import type { ReactNode } from "react";

interface Channel {
  name: "Instagram" | "WhatsApp" | "Facebook" | "YouTube";
  href: string;
  icon: ReactNode;
}

/** Brand-colored SVG icons for the 4 contact channels (Instagram, WhatsApp, Facebook, YouTube). */
export default function SocialChannels({ whatsappHref, variant = "light" }: { whatsappHref?: string; variant?: "light" | "glass" }) {
  const glass = variant === "glass";
  const channels: Channel[] = [
    {
      name: "Instagram",
      href: "https://www.instagram.com",
      icon: (
        <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
          <defs>
            <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#feda75" />
              <stop offset="30%" stopColor="#fa7e1e" />
              <stop offset="60%" stopColor="#d62976" />
              <stop offset="85%" stopColor="#962fbf" />
              <stop offset="100%" stopColor="#4f5bd5" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="15" fill="url(#ig-grad)" />
          <rect x="8.5" y="8.5" width="15" height="15" rx="4.2" fill="none" stroke="#fff" strokeWidth="1.9" />
          <circle cx="16" cy="16" r="3.6" fill="none" stroke="#fff" strokeWidth="1.9" />
          <circle cx="20.6" cy="11.4" r="1.1" fill="#fff" />
        </svg>
      ),
    },
    {
      name: "WhatsApp",
      href: whatsappHref || "https://wa.me/",
      icon: (
        <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
          <circle cx="16" cy="16" r="15" fill="#25D366" />
          <path
            d="M16 7.8a8.1 8.1 0 0 0-7 12.2l-.9 3.6 3.7-.9A8.1 8.1 0 1 0 16 7.8Zm4.5 11.4c-.2.5-1 .9-1.5 1-.4.1-.9.1-1.5-.1a11 11 0 0 1-5-4.3c-.6-.9-.9-1.8-.9-2.4 0-.7.4-1.2.7-1.4.2-.2.5-.2.7-.2h.5c.2 0 .4 0 .6.4l.7 1.7c.1.2.1.4 0 .6l-.4.5c-.1.1-.2.3-.1.5.2.4.7 1.2 1.4 1.8.8.7 1.5 1 1.8 1.1.2.1.4.1.5-.1l.6-.7c.2-.2.3-.2.6-.1l1.6.8c.2.1.4.2.4.4.1.2 0 .7-.2 1.2Z"
            fill="#fff"
          />
        </svg>
      ),
    },
    {
      name: "Facebook",
      href: "https://www.facebook.com",
      icon: (
        <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
          <circle cx="16" cy="16" r="15" fill="#1877F2" />
          <path
            d="M17.6 25.5v-8.4h2.8l.4-3.3h-3.2v-2.1c0-.9.3-1.6 1.6-1.6h1.7V7.2c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H11.5v3.3h2.7v8.4h3.4Z"
            fill="#fff"
          />
        </svg>
      ),
    },
    {
      name: "YouTube",
      href: "https://www.youtube.com",
      icon: (
        <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
          <rect x="2" y="6.5" width="28" height="19" rx="5.5" fill="#FF0000" />
          <path d="M13.5 11.8v8.4l7.2-4.2-7.2-4.2Z" fill="#fff" />
        </svg>
      ),
    },
  ];

  return (
    <section
      className={glass
        ? "flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-white/20 bg-[#06180c]/45 p-4 text-white sm:p-5"
        : "flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border border-line bg-white p-5 shadow-soft sm:p-6"}
      aria-labelledby="social-heading"
    >
      <h2 id="social-heading" className={`text-base font-bold ${glass ? "text-white" : "text-ink"}`}>
        {glass ? "Follow or message us" : "Connect with us"}
      </h2>

      <ul className="flex items-center gap-3">
        {channels.map((ch) => (
          <li key={ch.name}>
            <a
              href={ch.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={ch.name}
              title={ch.name}
              className={glass
                ? "grid size-12 place-items-center rounded-2xl border border-white/20 bg-white/10 transition-all duration-200 hover:-translate-y-0.5 hover:border-lemon/60 hover:bg-white/20"
                : "grid size-12 place-items-center rounded-2xl border border-line bg-paper transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-olive/50 hover:shadow-soft"}
            >
              {ch.icon}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
