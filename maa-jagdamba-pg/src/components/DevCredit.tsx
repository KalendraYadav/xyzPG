const DEVELOPERS = [
  { name: "Kalendra", url: process.env.NEXT_PUBLIC_DEV_KALENDRA_URL?.trim() || "" },
  { name: "Aryan", url: process.env.NEXT_PUBLIC_DEV_ARYAN_URL?.trim() || "" },
] as const;

function DevName({ name, url, hero }: { name: string; url: string; hero: boolean }) {
  const cls = hero
    ? "font-extrabold text-[#0f172a] transition-colors hover:text-[#2563eb]"
    : "font-semibold text-ink/85 transition-colors hover:text-brand";
  return url ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`${cls} underline decoration-current/35 underline-offset-2`}>
      {name}
    </a>
  ) : (
    <span className={cls}>{name}</span>
  );
}

/** V2 Clean & Bold (Electric Blue) developer signature for the hero edge, plus inline footer credit. */
export default function DevCredit({ variant = "footer" }: { variant?: "hero" | "footer" }) {
  const [first, second] = DEVELOPERS;

  if (variant === "hero") {
    return (
      <div
        data-testid="dev-credit-badge"
        className="inline-flex max-w-full items-center gap-2 rounded-2xl border-[1.5px] border-[#2563eb] bg-gradient-to-br from-white via-[#f5f9ff] to-[#e6f0ff] px-3 py-1.5 shadow-[0_10px_28px_rgba(37,99,235,0.22),0_2px_8px_rgba(15,23,42,0.08)] sm:gap-3 sm:px-4 sm:py-2.5"
      >
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-lg border border-[#bfdbfe] bg-[#eff6ff] font-mono text-[11px] font-extrabold text-[#2563eb] sm:size-9 sm:rounded-xl sm:text-[13px]"
        >
          &lt;/&gt;
        </span>
        <span aria-hidden="true" className="h-6 w-px shrink-0 bg-[#93c5fd]/75 sm:h-8" />
        <div className="min-w-0 leading-tight">
          <span className="block text-[8px] font-bold tracking-[0.11em] text-[#2563eb] uppercase min-[375px]:text-[9px] sm:text-[10px]">
            Designed &amp; Developed by
          </span>
          <p className="mt-0.5 truncate text-[11px] font-extrabold tracking-tight text-[#0f172a] min-[375px]:text-xs sm:text-sm">
            <DevName name={first.name} url={first.url} hero />
            <span className="mx-1 font-bold text-[#2563eb]">&amp;</span>
            <DevName name={second.name} url={second.url} hero />
          </p>
        </div>
      </div>
    );
  }

  return (
    <p className="inline-flex flex-wrap items-center gap-x-1 text-xs text-muted">
      <span>Designed &amp; Developed by</span>{" "}
      <DevName name={first.name} url={first.url} hero={false} />
      <span>&amp;</span>
      <DevName name={second.name} url={second.url} hero={false} />
    </p>
  );
}
