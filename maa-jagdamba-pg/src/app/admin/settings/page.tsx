"use client";
import { useEffect, useState } from "react";
import { publish, uploadImage } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import type { Site } from "@/lib/types";
import { waNumber } from "@/lib/utils";

const empty: Site = { whatsapp: "", phone: "", email: "", address: "", hours: "", about: "", heroImage: "", heroCutout: "" };

export default function Settings() {
  const [site, setSite] = useState<Site | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    supabase().from("site_settings").select("data").eq("id", 1).maybeSingle()
      .then(({ data, error }) => (error ? setMsg({ ok: false, text: error.message }) : setSite({ ...empty, ...(data?.data as Partial<Site>) })));
  }, []);
  if (!site) return <p className="text-muted">{msg?.text ?? "Loading…"}</p>;
  const field = (k: keyof Site, label: string, type = "text") => (
    <label className="mt-4 block"><span className="label">{label}</span><input type={type} className="field" value={site[k]} onChange={(e) => setSite({ ...site, [k]: e.target.value })} /></label>
  );
  return (
    <form onSubmit={async (e) => {
      e.preventDefault();
      if (site.whatsapp && !waNumber(site.whatsapp)) return setMsg({ ok: false, text: "Check the WhatsApp number." });
      setBusy(true);
      const { error } = await supabase().from("site_settings").upsert({ id: 1, data: site });
      setBusy(false);
      if (!error) publish();
      setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "Saved. The website updates within a minute." });
    }}>
      <h1 className="h-section">Business details</h1>
      <p className="mt-1 text-muted">Empty fields are simply not shown on the website.</p>
      <div className="panel mt-4">
        {field("whatsapp", "Owner's WhatsApp number", "tel")}
        {field("phone", "Phone number", "tel")}
        {field("email", "Email", "email")}
        {field("address", "Business address")}
        {field("hours", "Business hours")}
        <label className="mt-4 block"><span className="label">About us text</span><textarea className="field" rows={5} value={site.about} onChange={(e) => setSite({ ...site, about: e.target.value })} /></label>
        <div className="mt-4">
          <p className="label">Homepage photo</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {site.heroImage && <img src={site.heroImage} alt="Current homepage photo" className="mb-3 aspect-video w-60 rounded-xl object-cover" />}
          <div className="flex gap-2">
            <label className="btn-ghost btn-sm cursor-pointer">Upload<input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setBusy(true);
              try { const up = await uploadImage(file); setSite((s) => s && { ...s, heroImage: up.url }); setMsg({ ok: true, text: "Uploaded. Press Save." }); }
              catch (err) { setMsg({ ok: false, text: (err as Error).message }); }
              setBusy(false);
            }} /></label>
            {site.heroImage && <button type="button" className="btn-ghost btn-sm" onClick={() => setSite({ ...site, heroImage: "" })}>Remove</button>}
          </div>
          <p className="mt-2 text-sm text-muted">Optional. Without one, the moving-in artwork is shown.</p>
        </div>
        <div className="mt-5">
          <p className="label">Homepage person (cut-out with transparent background, PNG)</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {site.heroCutout && <img src={site.heroCutout} alt="Current homepage cut-out" className="mb-3 h-40 object-contain" />}
          <div className="flex gap-2">
            <label className="btn-ghost btn-sm cursor-pointer">Upload<input type="file" accept="image/png,image/webp" className="sr-only" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setBusy(true);
              try { const up = await uploadImage(file, true); setSite((s) => s && { ...s, heroCutout: up.url }); setMsg({ ok: true, text: "Uploaded. Press Save." }); }
              catch (err) { setMsg({ ok: false, text: (err as Error).message }); }
              setBusy(false);
            }} /></label>
            {site.heroCutout && <button type="button" className="btn-ghost btn-sm" onClick={() => setSite({ ...site, heroCutout: "" })}>Remove</button>}
          </div>
          <p className="mt-2 text-sm text-muted">Use only a photo you have permission to publish. It takes the place of the homepage artwork.</p>
        </div>
      </div>
      <div role="status">{msg && <p className={`mt-3 font-semibold ${msg.ok ? "text-brand" : "text-danger"}`}>{msg.text}</p>}</div>
      <button className="btn-primary mt-4" disabled={busy}>{busy ? "Please wait…" : "Save"}</button>
    </form>
  );
}
