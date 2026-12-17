import type { Media, Property, Room } from "./types";

export const FACILITIES: Record<string, { label: string; text: string }> = {
  furnished: { label: "Furnished rooms", text: "Beds, storage and study furniture, as listed for each property." },
  wifi: { label: "Wi-Fi", text: "Internet access for study and work." },
  food: { label: "Food and dining", text: "Meals provided; check the property page for details." },
  ro: { label: "RO drinking water", text: "Filtered drinking water." },
  bathroom: { label: "Attached bathroom", text: "Bathroom attached to the room." },
  housekeeping: { label: "Housekeeping", text: "Cleaning of rooms or common spaces." },
  laundry: { label: "Laundry", text: "Washing machine or laundry service." },
  power: { label: "Power backup", text: "Backup supply during power cuts." },
  parking: { label: "Parking", text: "Space for two-wheelers or cars." },
  security: { label: "Security arrangements", text: "Measures such as CCTV or a guard, as listed." },
  common: { label: "Common areas", text: "Shared sitting or study space." },
};
export const SHARING: Record<number, string> = { 1: "Single", 2: "Double", 3: "Triple", 4: "Four" };
export const GENDER = { boys: "Boys", girls: "Girls", unisex: "Unisex" } as const;
export const MEDIA_CATEGORIES = ["Building", "Room", "Bathroom", "Kitchen", "Dining", "Common area", "Other"];
export const LANDMARK_TYPES = ["College", "University", "Coaching centre", "Hospital", "Market", "Public transport", "Other"];

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export function startingRent(p: Property, rooms: Room[] = p.rooms): number | null {
  const rents = rooms.map((r) => r.rent).filter((n) => n > 0);
  return rents.length ? Math.min(...rents) : null;
}
export const availableRooms = (p: Property) => p.rooms.reduce((n, r) => n + r.available, 0);
export function availability(p: Property) {
  if (!p.rooms.some((r) => r.total > 0)) return { label: "Ask for availability", open: false };
  const n = availableRooms(p);
  return n > 0 ? { label: `${n} room${n === 1 ? "" : "s"} available`, open: true } : { label: "Fully occupied", open: false };
}
export const sortRooms = (rooms: Room[]) => [...rooms].sort((a, b) => a.sharing - b.sharing || Number(!!b.ac) - Number(!!a.ac));
export const acLabel = (r: Room) => (r.ac ? "AC" : "Non-AC");
export const roomName = (r: Room) => `${SHARING[r.sharing]} sharing · ${acLabel(r)}`;
export function sharingLabel(p: Property) {
  if (!p.rooms.length) return "";
  const rooms = sortRooms(p.rooms);
  return `${[...new Set(rooms.map((r) => SHARING[r.sharing]))].join(" / ")} sharing · ${[...new Set(rooms.map(acLabel))].join(" & ")}`;
}

/** All photos, cover first. */
export function photosOf(p: Property): Media[] {
  const images = p.media.filter((m) => m.type === "image");
  return images.sort((a, b) => Number(b.id === p.cover_id) - Number(a.id === p.cover_id));
}

export function cover(p: Property): Media | undefined {
  const images = p.media.filter((m) => m.type === "image");
  return images.find((m) => m.id === p.cover_id) ?? images[0];
}

/** Returns "" when the number is not usable. 10-digit numbers are treated as Indian. */
export function waNumber(raw: string) {
  const d = (raw || "").replace(/\D/g, "").replace(/^0+/, "");
  if (d.length === 10) return "91" + d;
  return d.length >= 11 && d.length <= 15 ? d : "";
}
export function waLink(raw: string, message: string) {
  const n = waNumber(raw);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(message)}` : "";
}
export const enquiryMessage = (name?: string) =>
  `Hello, I am interested in ${name ? name : "your PG accommodation"}. Please share the details regarding room availability, rent and facilities.`;

export const isHttps = (u: string) => /^https:\/\//i.test(u || "");
export function mapsLink(p: Property) {
  if (isHttps(p.maps_url)) return p.maps_url;
  return p.lat != null && p.lng != null ? `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}` : "";
}
export const mapsEmbed = (p: Property) =>
  p.lat != null && p.lng != null ? `https://www.google.com/maps?q=${p.lat},${p.lng}&z=16&output=embed` : "";

export function videoEmbed(url: string) {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  return yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}` : "";
}

export type Filters = { q: string; area: string; gender: string; sharing: string; ac: string; min: string; max: string; open: string; sort: string };
export const FILTER_KEYS = ["q", "area", "gender", "sharing", "ac", "min", "max", "open", "sort"] as const;
export const RENT_RANGES: [number, number][] = [[4000, 5000], [5000, 6000], [6000, 8000], [8000, 12000]];

export function filterProperties(list: Property[], f: Partial<Filters>) {
  const q = (f.q ?? "").trim().toLowerCase();
  let min = Number(f.min) || 0;
  let max = Number(f.max) || 0;
  if (min && max && min > max) [min, max] = [max, min];
  const sharing = Number(f.sharing) || 0;
  const roomFilter = Boolean(sharing || f.ac || min || max || f.open);
  const matches = list.flatMap((p) => {
    if (f.gender && p.gender !== f.gender) return [];
    if (f.area && p.area !== f.area) return [];
    if (q && !`${p.name} ${p.area} ${p.city} ${p.address} ${p.landmarks.map((l) => l.name).join(" ")}`.toLowerCase().includes(q)) return [];
    // Seater, AC, rent range and availability must all hold for the SAME room type.
    const rooms = p.rooms.filter(
      (r) =>
        (!sharing || r.sharing === sharing) &&
        (!f.ac || (f.ac === "ac") === !!r.ac) &&
        (!min || r.rent >= min) &&
        (!max || (r.rent > 0 && r.rent <= max)) &&
        (!f.open || r.available > 0),
    );
    if (roomFilter && !rooms.length) return [];
    return [{ p, price: startingRent(p, roomFilter ? rooms : p.rooms) }];
  });
  const price = (v: number | null, dir: number) => (v == null ? Infinity : v * dir);
  if (f.sort === "price-asc") matches.sort((a, b) => price(a.price, 1) - price(b.price, 1));
  if (f.sort === "price-desc") matches.sort((a, b) => price(a.price, -1) - price(b.price, -1));
  if (f.sort === "availability") matches.sort((a, b) => availableRooms(b.p) - availableRooms(a.p));
  return matches.map((m) => m.p);
}
