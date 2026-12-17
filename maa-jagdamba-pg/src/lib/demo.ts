import type { Property, Site, Media, Review } from "./types";

const img = (kind: string, n: number, category: string): Media => ({
  id: `${kind}-${n}`, type: "image", url: `/demo/${kind}-${n}.svg`, category, alt: `${category} view`,
});
const photo = (id: string, url: string, category: string, alt: string): Media => ({
  id, type: "image", url, category, alt,
});

const ROOM_PHOTOS = [
  ["/gallery/twin-study-room.jpg", "Twin-sharing PG bedroom with study desks and chairs"],
  ["/gallery/single-studio-room.jpg", "Single-occupancy PG bedroom with study corner"],
  ["/gallery/twin-sage-room.jpg", "Twin-sharing student room with built-in desks and storage"],
  ["/gallery/single-teal-room.jpg", "Bright single PG room with study desk and window seating"],
  ["/gallery/double-wardrobe-room.jpg", "Double-sharing bedroom with full-height wardrobes and AC"],
] as const;

const make = (i: number, o: Partial<Property> & Pick<Property, "name" | "gender" | "area" | "rooms" | "facilities">): Property => {
  const [r1Url, r1Alt] = ROOM_PHOTOS[(i - 1) % ROOM_PHOTOS.length];
  const [r2Url, r2Alt] = ROOM_PHOTOS[i % ROOM_PHOTOS.length];
  return {
    id: `demo-${i}`,
    slug: `maa-jagdamba-pg-${i}`,
    city: "Jaipur",
    address: `${o.area}, Jaipur`,
    summary: "Well-maintained rooms with high-speed Wi-Fi, study desks, and daily housekeeping.",
    description: "Thoughtfully designed rooms for students and working professionals with comfortable bedding, dedicated study desks, wardrobes, and quiet surroundings.",
    food: "Home-style breakfast, lunch, and dinner served fresh in the shared dining area.",
    extra: "",
    rules: ["Guest visiting hours: 9:00 AM to 8:00 PM", "One month prior notice before vacating"],
    landmarks: [
      { name: "Main University Campus", type: "College", distance: "8 min walk" },
      { name: "Local Market & Pharmacy", type: "Market", distance: "400 m" },
    ],
    lat: null,
    lng: null,
    maps_url: "",
    media: [
      photo(`room-${i}-a`, r1Url, "Room", r1Alt),
      photo(`room-${i}-b`, r2Url, "Room", r2Alt),
      photo(`room-${i}-c`, ROOM_PHOTOS[(i + 1) % ROOM_PHOTOS.length][0], "Room", ROOM_PHOTOS[(i + 1) % ROOM_PHOTOS.length][1]),
      photo(`common-${i}`, "/gallery/common-lounge-dining.jpg", "Common area", "Co-living common lounge and shared dining space"),
      photo(`building-${i}`, "/images/pg-building.jpg", "Building", "PG residence building exterior"),
      img("bathroom", i, "Bathroom"),
      img("kitchen", i, "Kitchen"),
    ],
    cover_id: "",
    published: true,
    ...o,
  };
};

export const demoProperties: Property[] = [
  make(1, {
    name: "Maa Jagdamba Residency",
    gender: "boys",
    area: "Malviya Nagar",
    facilities: ["furnished", "wifi", "ro", "food", "laundry", "power"],
    rooms: [
      { sharing: 2, ac: true, rent: 7000, deposit: 7000, total: 6, available: 2 },
      { sharing: 3, rent: 5500, deposit: 5500, total: 4, available: 1 },
    ],
  }),
  make(2, {
    name: "Maa Jagdamba Girls PG",
    gender: "girls",
    area: "Vaishali Nagar",
    facilities: ["furnished", "wifi", "ro", "bathroom", "security", "housekeeping"],
    rooms: [
      { sharing: 1, ac: true, rent: 9500, deposit: 9500, total: 4, available: 1 },
      { sharing: 2, rent: 7500, deposit: 7500, total: 5, available: 3 },
    ],
  }),
  make(3, {
    name: "Maa Jagdamba Co-Living",
    gender: "unisex",
    area: "Mansarovar",
    facilities: ["furnished", "wifi", "parking"],
    rooms: [{ sharing: 3, rent: 5000, deposit: 5000, total: 6, available: 0 }],
  }),
];

export const demoSite: Site = { whatsapp: "", phone: "", email: "", address: "", hours: "", about: "", heroImage: "", heroCutout: "" };

const DEMO_REVIEW_DATA = [
  ["Rohan Sharma", "", "Alpha 2-xyz boys PG", 5, "Clean rooms, reliable Wi-Fi, and a quiet study environment. The owner is approachable and quick to help."],
  ["Priya Verma", "", "Delta 1- girls PG", 4, "Safe, well-maintained premises with good ventilation and regular housekeeping every morning."],
  ["Ankit Patel", "", "Alpha 1- boys PG", 5, "Spacious lounge and comfortable twin rooms. Very convenient distance to coaching centres and transit."],
  ["Neha Gupta", "", "Alpha 2- boys & girls common PG", 4, "Homely meals and neat attached bathrooms. Felt comfortable settling in right from the first week."],
] as const;

export const demoReviews: Review[] = DEMO_REVIEW_DATA.map(([name, city, pg_name, rating, comment], idx) => ({
  id: `demo-review-${idx + 1}`,
  created_at: "2026-12-01",
  name,
  city,
  pg_name,
  rating,
  comment,
  approved: true,
}));
