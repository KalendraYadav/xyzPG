// Original sticker artwork for Maa Jagdamba PG. White outline gives the "sticker" feel.
const S = { stroke: "#fff", strokeWidth: 7, paintOrder: "stroke" as const, strokeLinejoin: "round" as const };

const art = {
  house: (
    <g {...S}>
      <path d="M12 46 50 14l38 32v40H12z" fill="#ffd34d" /><path d="M6 48 50 10l44 38-7 8-37-32-37 32z" fill="#ef5d78" />
      <path d="M40 86V62a10 10 0 0 1 20 0v24z" fill="#187a30" /><rect x="21" y="55" width="13" height="13" rx="2" fill="#8fd3f4" /><rect x="66" y="55" width="13" height="13" rx="2" fill="#8fd3f4" />
    </g>
  ),
  books: (
    <g {...S}>
      <rect x="12" y="66" width="76" height="18" rx="4" fill="#4aa8e8" /><rect x="18" y="47" width="68" height="18" rx="4" fill="#ff8a3d" />
      <rect x="14" y="28" width="62" height="18" rx="4" fill="#52b96a" /><path d="M24 28v18M30 66v18M30 47v18" stroke="#fff" strokeWidth="4" />
    </g>
  ),
  cup: (
    <g {...S}>
      <path d="M20 40h50v24a20 20 0 0 1-20 20H40a20 20 0 0 1-20-20z" fill="#ef5d9a" /><path d="M70 48h8a10 10 0 0 1 0 22h-9" fill="none" stroke="#ef5d9a" strokeWidth="8" />
      <path d="M33 14q-7 8 0 16M47 10q-7 9 0 20M60 14q-7 8 0 16" fill="none" stroke="#7ac9b0" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  key: (
    <g {...S}>
      <path d="M48 44h40v12h-8v14H68V56h-4v10H52V56h-4z" fill="#f4b400" /><circle cx="32" cy="50" r="22" fill="#ffd34d" /><circle cx="27" cy="50" r="7" fill="#fff" />
    </g>
  ),
  spark: <path d="M50 8c4 28 14 38 42 42-28 4-38 14-42 42-4-28-14-38-42-42 28-4 38-14 42-42z" fill="#ffb02e" {...S} />,
};

export function Sticker({ name, className = "", delay = 0 }: { name: keyof typeof art; className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={`pointer-events-none absolute animate-bob drop-shadow-md ${className}`} style={{ animationDelay: `${delay}s` }}>
      {art[name]}
    </svg>
  );
}

/** Default homepage artwork: a packed suitcase, backpack and books. */
export function MoveIn({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 360" className={className} role="img" aria-label="Suitcase, backpack and books ready for moving in">
      <ellipse cx="210" cy="332" rx="185" ry="16" fill="#187a30" opacity=".12" />
      <g>
        <path d="M232 96V48a14 14 0 0 1 14-14h50a14 14 0 0 1 14 14v48" fill="none" stroke="#3f4a45" strokeWidth="12" strokeLinecap="round" />
        <rect x="188" y="92" width="166" height="224" rx="30" fill="#ff8a1f" />
        <path d="M228 112v184M271 112v184M314 112v184" stroke="#e86f06" strokeWidth="11" strokeLinecap="round" />
        <circle cx="218" cy="321" r="11" fill="#27302c" /><circle cx="324" cy="321" r="11" fill="#27302c" />
        <rect x="286" y="150" width="46" height="30" rx="8" fill="#eef76a" transform="rotate(-9 309 165)" />
      </g>
      <g>
        <path d="M70 190q0-72 58-72t58 72v118a18 18 0 0 1-18 18H88a18 18 0 0 1-18-18z" fill="#1f8a3a" />
        <path d="M108 122v-10a20 20 0 0 1 40 0v10" fill="none" stroke="#105c23" strokeWidth="10" />
        <rect x="88" y="232" width="80" height="74" rx="18" fill="#2fa351" />
        <path d="M96 250h64" stroke="#eef76a" strokeWidth="7" strokeLinecap="round" />
        <path d="M70 214h116" stroke="#105c23" strokeWidth="7" />
      </g>
      <g>
        <rect x="22" y="302" width="104" height="22" rx="6" fill="#4aa8e8" /><rect x="32" y="280" width="90" height="22" rx="6" fill="#ef5d78" />
        <path d="M46 280v22M40 302v22" stroke="#fff" strokeWidth="5" />
      </g>
    </svg>
  );
}

export function DashedPaths({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 600" preserveAspectRatio="none" className={`pointer-events-none absolute inset-0 size-full ${className}`}>
      <g fill="none" stroke="#187a30" strokeOpacity=".22" strokeWidth="2">
        <path className="dash-path" d="M-20 420C180 330 190 80 430 60" /><path className="dash-path" d="M760-20c40 180 240 190 460 150" /><path className="dash-path" d="M520 640c80-170 420-60 700-250" />
      </g>
    </svg>
  );
}
