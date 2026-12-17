export type Gender = "boys" | "girls" | "unisex";
export type Room = { sharing: number; ac?: boolean; rent: number; deposit: number; total: number; available: number };
export type Media = {
  id: string;
  type: "image" | "video";
  url: string;
  /** Smaller renditions, keyed by pixel width */
  sizes?: Record<string, string>;
  /** Storage object paths, used for deletion */
  paths?: string[];
  category: string;
  alt: string;
};
export type Landmark = { name: string; type: string; distance: string };
export type Property = {
  id: string;
  slug: string;
  name: string;
  gender: Gender;
  area: string;
  city: string;
  address: string;
  summary: string;
  description: string;
  food: string;
  extra: string;
  rooms: Room[];
  facilities: string[];
  rules: string[];
  landmarks: Landmark[];
  lat: number | null;
  lng: number | null;
  maps_url: string;
  media: Media[];
  cover_id: string;
  published: boolean;
};
export type Site = { whatsapp: string; phone: string; email: string; address: string; hours: string; about: string; heroImage: string; heroCutout: string };
export type Post = { id: string; slug: string; title: string; excerpt: string; body: string; published: boolean; published_at: string; updated_at?: string };
export type Review = { id: string; created_at: string; name: string; city: string; pg_name: string; rating: number; comment: string; approved: boolean };
