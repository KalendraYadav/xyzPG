"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { publish, removeFiles, uploadImage, uploadVideo } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import type { Landmark, Media, Property, Room } from "@/lib/types";
import { FACILITIES, LANDMARK_TYPES, MEDIA_CATEGORIES, SHARING, cover, isHttps, mapsLink } from "@/lib/utils";
import Photo from "./Photo";

export const blank = (): Property => ({
  id: crypto.randomUUID(), slug: "", name: "", gender: "boys", area: "", city: "", address: "", summary: "", description: "", food: "", extra: "",
  rooms: [], facilities: [], rules: [], landmarks: [], lat: null, lng: null, maps_url: "", media: [], cover_id: "", published: false,
});
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="panel mt-4"><h2 className="mb-4 text-lg font-bold">{title}</h2>{children}</section>;
}

export default function PropertyForm({ initial, isNew }: { initial: Property; isNew: boolean }) {
  const router = useRouter();
  const [p, setP] = useState(initial);
  const [rules, setRules] = useState(initial.rules.join("\n"));
  const [coords, setCoords] = useState(initial.lat != null ? `${initial.lat}, ${initial.lng}` : "");
  const [removed, setRemoved] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof Property>(k: K, v: Property[K]) => { setP((x) => ({ ...x, [k]: v })); setDirty(true); setMsg(null); };
  const text = (k: "name" | "area" | "city" | "address" | "summary" | "maps_url", label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block"><span className="label">{label}</span><input className="field" value={p[k]} onChange={(e) => set(k, e.target.value)} {...extra} /></label>
  );
  const area = (k: "description" | "food" | "extra", label: string, rows = 3) => (
    <label className="mt-4 block"><span className="label">{label}</span><textarea className="field" rows={rows} value={p[k]} onChange={(e) => set(k, e.target.value)} /></label>
  );

  const same = (r: Room, sharing: number, ac: boolean) => r.sharing === sharing && !!r.ac === ac;
  const room = (sharing: number, ac: boolean) => p.rooms.find((r) => same(r, sharing, ac));
  const setRoom = (sharing: number, ac: boolean, patch: Partial<Room>) => set("rooms", p.rooms.map((r) => (same(r, sharing, ac) ? { ...r, ...patch } : r)));
  const toggleRoom = (sharing: number, ac: boolean) => set("rooms", room(sharing, ac) ? p.rooms.filter((r) => !same(r, sharing, ac)) : [...p.rooms, { sharing, ac, rent: 0, deposit: 0, total: 0, available: 0 }]);
  const setLandmark = (i: number, patch: Partial<Landmark>) => set("landmarks", p.landmarks.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const setMedia = (id: string, patch: Partial<Media>) => set("media", p.media.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const move = (i: number, d: number) => {
    const next = [...p.media];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    set("media", next);
  };
  const removeMedia = (m: Media) => { set("media", p.media.filter((x) => x.id !== m.id)); setRemoved((r) => [...r, ...(m.paths ?? [])]); };

  async function upload(files: FileList | null, kind: "image" | "video") {
    if (!files?.length) return;
    setMsg(null);
    const errors: string[] = [];
    let n = 0;
    for (const file of Array.from(files)) {
      setBusy(`Uploading ${++n} of ${files.length}…`);
      try {
        const up = kind === "image" ? await uploadImage(file) : await uploadVideo(file);
        const item: Media = { ...up, type: kind, category: kind === "image" ? "Room" : "Other", alt: `${p.name || "PG"} ${kind === "image" ? "photo" : "video"}` };
        setP((x) => ({ ...x, media: [...x.media, item] }));
        setDirty(true);
      } catch (e) { errors.push((e as Error).message); }
    }
    setBusy("");
    if (errors.length) setMsg({ ok: false, text: errors.join(" ") });
  }

  function addVideoUrl() {
    if (!isHttps(videoUrl)) return setMsg({ ok: false, text: "Paste a full https:// video link." });
    set("media", [...p.media, { id: crypto.randomUUID(), type: "video", url: videoUrl, category: "Other", alt: `${p.name} video` }]);
    setVideoUrl("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const fail = (t: string) => setMsg({ ok: false, text: t });
    if (p.name.trim().length < 2) return fail("Enter the PG name.");
    if (!p.area.trim()) return fail("Enter the area or locality.");
    let lat: number | null = null, lng: number | null = null;
    if (coords.trim()) {
      const m = coords.match(/^\s*(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)\s*$/);
      if (!m || Math.abs(+m[1]) > 90 || Math.abs(+m[3]) > 180) return fail('Coordinates should look like "28.4744, 77.5040".');
      [lat, lng] = [+m[1], +m[3]];
    }
    if (p.maps_url && !isHttps(p.maps_url)) return fail("The Google Maps link must start with https://");
    if (p.rooms.some((r) => r.available > r.total)) return fail("Available rooms cannot be more than total rooms.");
    setBusy("Saving…");
    const row = {
      ...p, name: p.name.trim(), slug: p.slug || `${slugify(`${p.name} ${p.area}`) || "pg"}-${p.id.slice(0, 4)}`, lat, lng,
      rules: rules.split("\n").map((r) => r.trim()).filter(Boolean),
      landmarks: p.landmarks.filter((l) => l.name.trim()),
      cover_id: cover(p)?.id ?? "", updated_at: new Date().toISOString(),
    };
    const { error } = await supabase().from("properties").upsert(row);
    setBusy("");
    if (error) return fail(error.message);
    await removeFiles(removed);
    setRemoved([]); setP(row); setDirty(false);
    publish();
    setMsg({ ok: true, text: row.published ? "Saved. The website updates within a minute." : "Saved as a draft." });
    if (isNew) router.replace(`/admin/properties/${row.id}`);
  }

  const coverId = cover(p)?.id;
  const num = (v: string) => Math.max(0, Math.floor(Number(v) || 0));

  return (
    <form onSubmit={save} noValidate>
      <Link href="/admin/properties" className="text-sm font-semibold text-muted">← All properties</Link>
      <h1 className="h-section mt-2">{isNew ? "Add PG" : `Edit ${initial.name}`}</h1>

      <Group title="Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          {text("name", "PG name")}
          <label><span className="label">For</span>
            <select className="field" value={p.gender} onChange={(e) => set("gender", e.target.value as Property["gender"])}><option value="boys">Boys</option><option value="girls">Girls</option><option value="unisex">Unisex</option></select></label>
          {text("area", "Area / locality")}
          {text("city", "City")}
        </div>
        <div className="mt-4">{text("address", "Complete address")}</div>
        <div className="mt-4">{text("summary", "Short description (shown on the card)", { maxLength: 160 })}</div>
        {area("description", "Full description", 5)}
      </Group>

      <Group title="Rooms, rent and availability">
        {[1, 2, 3, 4].flatMap((s) => [false, true].map((ac) => {
          const r = room(s, ac);
          const title = `${SHARING[s]} sharing · ${ac ? "AC" : "Non-AC"}`;
          return (
            <fieldset key={title} className="border-b border-line py-3 last:border-0">
              <legend className="sr-only">{title}</legend>
              <label className="flex items-center gap-3 font-semibold"><input type="checkbox" className="size-5 accent-brand" checked={!!r} onChange={() => toggleRoom(s, ac)} />{title}</label>
              {r && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {([["rent", "Monthly rent ₹"], ["deposit", "Deposit ₹"], ["total", "Total rooms"], ["available", "Available now"]] as const).map(([k, label]) => (
                    <label key={k}><span className="label">{label}</span><input type="number" min={0} inputMode="numeric" className="field" value={r[k] || ""} placeholder="0" onChange={(e) => setRoom(s, ac, { [k]: num(e.target.value) })} /></label>
                  ))}
                </div>
              )}
            </fieldset>
          );
        }))}
      </Group>

      <Group title="Facilities, food and rules">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Object.entries(FACILITIES).map(([k, f]) => (
            <label key={k} className="flex min-h-11 items-center gap-2.5 text-sm font-semibold">
              <input type="checkbox" className="size-5 accent-brand" checked={p.facilities.includes(k)} onChange={(e) => set("facilities", e.target.checked ? [...p.facilities, k] : p.facilities.filter((x) => x !== k))} />{f.label}
            </label>
          ))}
        </div>
        {area("food", "Food details (meals, timings, charges)")}
        <label className="mt-4 block"><span className="label">House rules (one per line)</span><textarea className="field" rows={4} value={rules} onChange={(e) => { setRules(e.target.value); setDirty(true); }} /></label>
        {area("extra", "Additional information")}
      </Group>

      <Group title="Location">
        <label className="block"><span className="label">Latitude, longitude</span><input className="field" value={coords} placeholder="In Google Maps, right-click the building and click the numbers to copy" onChange={(e) => { setCoords(e.target.value); setDirty(true); }} /></label>
        <div className="mt-4">{text("maps_url", "Or a verified Google Maps share link", { type: "url" })}</div>
        {mapsLink(p) && <a href={mapsLink(p)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-semibold text-brand">Test the saved location</a>}
        <h3 className="mt-6 font-bold">Nearby places (only ones you have checked)</h3>
        {p.landmarks.map((l, i) => (
          <div key={i} className="mt-3 grid gap-2 sm:grid-cols-[2fr_1.3fr_1fr_auto]">
            <input aria-label="Place name" className="field" placeholder="Name" value={l.name} onChange={(e) => setLandmark(i, { name: e.target.value })} />
            <select aria-label="Place type" className="field" value={l.type} onChange={(e) => setLandmark(i, { type: e.target.value })}>{LANDMARK_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            <input aria-label="Distance" className="field" placeholder="Distance" value={l.distance} onChange={(e) => setLandmark(i, { distance: e.target.value })} />
            <button type="button" className="btn-ghost btn-sm" onClick={() => set("landmarks", p.landmarks.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className="btn-ghost btn-sm mt-3" onClick={() => set("landmarks", [...p.landmarks, { name: "", type: "College", distance: "" }])}>Add nearby place</button>
      </Group>

      <Group title="Photos and videos">
        <div className="flex flex-wrap gap-3">
          <label className="btn-primary btn-sm cursor-pointer">Upload photos<input type="file" accept="image/*" multiple className="sr-only" disabled={!!busy} onChange={(e) => { upload(e.target.files, "image"); e.target.value = ""; }} /></label>
          <label className="btn-ghost btn-sm cursor-pointer">Upload video<input type="file" accept="video/mp4,video/webm" className="sr-only" disabled={!!busy} onChange={(e) => { upload(e.target.files, "video"); e.target.value = ""; }} /></label>
        </div>
        <div className="mt-3 flex gap-2">
          <input aria-label="Video link" className="field" placeholder="Or paste a YouTube link" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
          <button type="button" className="btn-ghost" onClick={addVideoUrl}>Add</button>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {p.media.map((m, i) => (
            <li key={m.id} className="overflow-hidden rounded-xl border border-line">
              <div className="aspect-[4/3]">{m.type === "image" ? <Photo media={m} sizes="240px" /> : <div className="grid size-full place-items-center bg-ivory p-3 text-center text-xs break-all">Video: {m.url}</div>}</div>
              <div className="space-y-2 p-2">
                {m.type === "image" && (
                  <>
                    <select aria-label="Photo of" className="field min-h-10 text-sm" value={m.category} onChange={(e) => setMedia(m.id, { category: e.target.value, alt: `${p.name} ${e.target.value.toLowerCase()}` })}>{MEDIA_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                    <label className="flex min-h-9 items-center gap-2 text-sm font-semibold"><input type="radio" name="cover" className="accent-brand" checked={coverId === m.id} onChange={() => set("cover_id", m.id)} />Cover photo</label>
                  </>
                )}
                <div className="flex gap-1">
                  <button type="button" className="btn-ghost btn-sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move earlier">←</button>
                  <button type="button" className="btn-ghost btn-sm" disabled={i === p.media.length - 1} onClick={() => move(i, 1)} aria-label="Move later">→</button>
                  <button type="button" className="btn-ghost btn-sm ml-auto text-danger" onClick={() => removeMedia(m)}>Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Group>

      <div className="sticky bottom-0 mt-4 border-t border-line bg-paper py-3">
        <div role="status">{(busy || msg) && <p className={`mb-2 text-sm font-semibold ${msg && !msg.ok ? "text-danger" : "text-brand"}`}>{busy || msg?.text}</p>}</div>
        <div className="flex items-center justify-between gap-4">
          <label className="flex items-center gap-2.5 font-semibold"><input type="checkbox" className="size-5 accent-brand" checked={p.published} onChange={(e) => set("published", e.target.checked)} />Show on website</label>
          <button className="btn-primary" disabled={!!busy}>Save</button>
        </div>
      </div>
    </form>
  );
}
