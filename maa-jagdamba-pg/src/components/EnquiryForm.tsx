"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { SHARING, waLink } from "@/lib/utils";

const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

type Errors = Partial<Record<"name" | "mobile" | "message", string>>;

function EnquiryPresetSync({ onSync }: { onSync: (pg: string, room: string) => void }) {
  const params = useSearchParams();
  const pg = params.get("pg") ?? "";
  const room = params.get("room") ?? "";
  useEffect(() => { onSync(pg, room); }, [pg, room, onSync]);
  return null;
}

export default function EnquiryForm({ options, whatsapp, variant = "light" }: { options: { slug: string; name: string }[]; whatsapp: string; variant?: "light" | "glass" }) {
  const glass = variant === "glass";
  const [pgSel, setPgSel] = useState("");
  const [roomSel, setRoomSel] = useState("");
  const syncPreset = useCallback((pg: string, room: string) => {
    if (pg) setPgSel(pg);
    if (room) setRoomSel(room);
  }, []);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<{ kind: "idle" | "busy" | "saved" | "whatsapp" | "offline" | "error"; link?: string }>({ kind: "idle" });
  const preview = process.env.NEXT_PUBLIC_DEMO === "1";
  const direct = !hasSupabase && !preview;
  const offline = direct && !waLink(whatsapp, "x");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const mobile = d.mobile.replace(/[\s-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0)/, "");
    const next: Errors = {};
    if (d.name.trim().length < 2) next.name = "Please enter your name.";
    if (!/^[6-9]\d{9}$/.test(mobile)) next.mobile = "Enter a 10-digit Indian mobile number.";
    if (d.message.length > 1000) next.message = "Please keep the message under 1000 characters.";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) return (form.elements.namedItem(first) as HTMLElement).focus();
    if (d.website) return setState({ kind: "saved" }); // honeypot

    const pg = options.find((o) => o.slug === d.pg)?.name ?? "";
    const text = `Hello, my name is ${d.name.trim()} (${mobile}). I am interested in ${pg || "your PG"}${d.room ? `, ${d.room}` : ""}. ${d.message.trim()}`.trim();
    const link = waLink(whatsapp, text);
    if (preview) {
      form.reset();
      setPgSel("");
      setRoomSel("");
      return setState({ kind: "saved" });
    }
    if (offline) {
      return setState({ kind: "offline" });
    }
    if (direct) {
      window.open(link, "_blank", "noopener");
      return setState({ kind: "whatsapp", link });
    }
    setState({ kind: "busy" });
    const { supabase } = await import("@/lib/supabase");
    const { error } = await supabase().from("enquiries").insert({ name: d.name.trim(), mobile, pg_name: pg, room_type: d.room, message: d.message.trim() });
    setState(error ? { kind: "error", link } : { kind: "saved", link });
    if (!error) form.reset();
  }

  const field = (name: keyof Errors) => ({ "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `${name}-error` : undefined });
  const error = (name: keyof Errors) => errors[name] && <p id={`${name}-error`} className={`mt-1 text-sm font-medium ${glass ? "text-[#ffb4b4]" : "text-danger"}`}>{errors[name]}</p>;
  const inputCls = glass
    ? "field !border-white/25 !bg-white/15 !text-white placeholder:!text-white/55 focus:!border-lemon/70 focus:!bg-white/20 [color-scheme:dark]"
    : "field";
  const selectCls = glass
    ? "field !border-white/25 !bg-white/15 !text-white focus:!border-lemon/70 focus:!bg-[#0a2613]/85 [color-scheme:dark]"
    : "field";
  const labelCls = glass ? "label text-mint/95" : "label";

  return (
    <form onSubmit={submit} noValidate className={glass ? "rounded-[1.75rem] border border-white/20 bg-[#06180c]/45 p-5 text-white shadow-[0_20px_50px_rgba(0,0,0,0.28)] sm:p-7" : "card !p-5 sm:!p-7"}>
      <Suspense fallback={null}><EnquiryPresetSync onSync={syncPreset} /></Suspense>
      <h2 className="text-xl font-bold">Ask about a room</h2>
      {offline && (
        <p className={`mt-2 rounded-xl px-3.5 py-2 text-xs font-medium ${glass ? "border border-white/20 bg-white/10 text-mint" : "bg-olive text-muted"}`}>
          Online enquiry submission is temporarily offline while our direct booking service is being connected.
        </p>
      )}
      <div className="mt-4"><label className="block"><span className={labelCls}>Name</span><input name="name" placeholder="Your full name" className={inputCls} autoComplete="name" maxLength={80} {...field("name")} /></label>{error("name")}</div>
      <div className="mt-4"><label className="block"><span className={labelCls}>Mobile number</span><input name="mobile" type="tel" inputMode="tel" placeholder="10-digit mobile number" autoComplete="tel" className={inputCls} {...field("mobile")} /></label>{error("mobile")}</div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label><span className={labelCls}>Interested PG</span>
          <select name="pg" className={selectCls} value={pgSel} onChange={(e) => setPgSel(e.target.value)}><option value="">Not sure yet</option>{options.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}</select></label>
        <label><span className={labelCls}>Preferred room type</span>
          <select name="room" className={selectCls} value={roomSel} onChange={(e) => setRoomSel(e.target.value)}><option value="">Any</option>{[1, 2, 3].map((n) => <option key={n}>{SHARING[n]} sharing</option>)}</select></label>
      </div>
      <div className="mt-4"><label className="block"><span className={labelCls}>Message</span><textarea name="message" rows={3} placeholder="Preferred move-in date or room questions" className={inputCls} {...field("message")} /></label>{error("message")}</div>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button className="btn-primary mt-5 w-full shadow-soft" disabled={state.kind === "busy"}>{state.kind === "busy" ? "Sending…" : direct && !offline ? "Continue on WhatsApp" : "Send enquiry"}</button>
      <div role="status" aria-live="polite">
        {state.kind === "saved" && <p className={`mt-4 rounded-xl p-4 font-semibold ${glass ? "border border-brand/40 bg-brand/35 text-mint" : "bg-brand-soft text-brand-dark"}`}>Thank you. Your enquiry has been received.</p>}
        {state.kind === "whatsapp" && <p className={`mt-4 rounded-xl p-4 ${glass ? "border border-brand/40 bg-brand/35 text-mint" : "bg-brand-soft text-brand-dark"}`}>Press send in WhatsApp to finish. <a href={state.link} target="_blank" rel="noopener noreferrer" className="font-bold underline">Open WhatsApp again</a></p>}
        {state.kind === "offline" && <p className={`mt-4 rounded-xl p-4 text-sm font-medium ${glass ? "border border-white/25 bg-white/15 text-mint" : "bg-olive text-ink"}`}>Direct form submission is temporarily unavailable. Please reach us through our social channels on this page.</p>}
        {state.kind === "error" && <p className={`mt-4 rounded-xl p-4 ${glass ? "border border-red-400/40 bg-red-950/60 text-[#ffb4b4]" : "bg-red-50 text-danger"}`}>Your enquiry could not be sent. Please try again{state.link && <> or <a href={state.link} className="font-bold underline">send it on WhatsApp</a></>}.</p>}
      </div>
    </form>
  );
}
