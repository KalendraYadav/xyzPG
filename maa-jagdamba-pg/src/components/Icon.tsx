const paths = {
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
  search: "M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm10 2-4.3-4.3",
  heart: "M12 20S3.5 15 3.5 8.8A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 2.4C20.5 15 12 20 12 20Z",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z",
  chat: "M4 20l1.4-4A8 8 0 1 1 8.5 18.8z",
  pin: "M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z",
  filter: "M4 6h16M7 12h10M10 18h4",
  menu: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z",
  close: "M6 6l12 12M18 6 6 18",
  left: "M19 12H5m6-6-6 6 6 6",
  right: "M5 12h14m-6-6 6 6-6 6",
  // facilities
  furnished: "M3 18V7m0 8h18v3m0-3v-3a3 3 0 0 0-3-3h-7v6M7 12.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z",
  wifi: "M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9 16.4a4.2 4.2 0 0 1 6 0M12 19.5h.01",
  food: "M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Zm12 1h1.5a2.500 2.500 0 0 1 0 5H17M8 3v3m3-3v3m3-3v3M4 21h14",
  ro: "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11Zm-3 11a3 3 0 0 0 3 3",
  bathroom: "M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5Zm3 0V6a2.500 2.500 0 0 1 5 0M7 19l-1 2m11-2 1 2",
  housekeeping: "M14 3 10 12m-3 0h8l2 9H5Zm2 5v4m4-4v4",
  laundry: "M5 3h14v18H5Zm7 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM8 5.500h.01M11 5.500h.01M7.500 13c2-1.500 4 1.500 9 0",
  power: "M13 2 5 14h6l-1 8 8-12h-6Z",
  parking: "M5 17v-5l2-5h10l2 5v5ZM5 12h14M7 17v2m10-2v2M8 14.500h.01M16 14.500h.01",
  security: "M12 3 5 6v5c0 5 3.500 8.500 7 10 3.500-1.500 7-5 7-10V6Zm-3 9 2 2 4-4",
  common: "M4 12V9a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v6H3ZM6 18v2m12-2v2",
};
export type IconName = keyof typeof paths;
export default function Icon({ name, className = "size-5", filled = false }: { name: IconName; className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name] ?? paths.home} />
    </svg>
  );
}
