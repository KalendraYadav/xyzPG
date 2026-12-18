"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import type { Property } from "@/lib/types";
import { FILTER_KEYS, RENT_RANGES, filterProperties, inr, type Filters } from "@/lib/utils";
import PropertyCard from "./PropertyCard";
import Icon from "./Icon";

function SearchParamSync({ onSync }: { onSync: (qs: string) => void }) {
  const qs = useSearchParams().toString();
  useEffect(() => { onSync(qs); }, [qs, onSync]);
  return null;
}

export default function Explorer({ properties, whatsapp }: { properties: Property[]; whatsapp: string }) {
  const path = usePathname();
  const [query, setQuery] = useState("");
  const syncQuery = useCallback((qs: string) => setQuery(qs), []);
  const params = new URLSearchParams(query);
  const f = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) ?? ""])) as Filters;
  const [sheet, setSheet] = useState(false);
  const range = /^(\d+)-(\d+)$/.exec(params.get("rent") ?? "");
  if (range && !f.min && !f.max) [f.min, f.max] = [range[1], range[2]];
  const set = (patch: Partial<Filters>) => {
    const next = new URLSearchParams(query);
    if (next.has("rent")) {
      next.delete("rent");
      if (f.min) next.set("min", f.min);
      if (f.max) next.set("max", f.max);
    }
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    const qs = next.toString();
    setQuery(qs);
    window.history.replaceState(null, "", qs ? `${path}?${qs}` : path);
  };
  const clear = () => {
    setQuery("");
    window.history.replaceState(null, "", path);
  };
  useEffect(() => {
    if (!sheet) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", esc); };
  }, [sheet]);

  const results = filterProperties(properties, f);
  const areas = [...new Set(properties.map((p) => p.area).filter(Boolean))].sort();
  const count = [f.area, f.gender, f.sharing, f.ac, f.min || f.max, f.open].filter(Boolean).length;

  const group = (title: string, key: "gender" | "sharing" | "ac", options: [string, string][]) => (
    <fieldset className="mt-5">
      <legend className="label">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, t]) => (
          <button type="button" key={v} aria-pressed={f[key] === v} onClick={() => set({ [key]: f[key] === v ? "" : v })} className={f[key] === v ? "chip-on" : "chip"}>{t}</button>
        ))}
      </div>
    </fieldset>
  );
  const rentInput = (key: "min" | "max", text: string) => (
    <label className="min-w-0 flex-1"><span className="sr-only">{text} monthly rent</span>
      <input type="number" inputMode="numeric" min={0} step={500} placeholder={`${text} ₹`} className="field !px-4" value={f[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  );
  const controls = (
    <>
      <label className="mt-5 block"><span className="label">Location</span>
        <select className="field" value={f.area} onChange={(e) => set({ area: e.target.value })}>
          <option value="">All locations</option>
          {areas.map((a) => <option key={a}>{a}</option>)}
        </select>
      </label>
      {group("Gender", "gender", [["boys", "Boys"], ["girls", "Girls"], ["unisex", "Unisex"]])}
      <fieldset className="mt-5">
        <legend className="label">Rent range (per month)</legend>
        <div className="flex items-center gap-2">{rentInput("min", "Min")}<span aria-hidden="true">–</span>{rentInput("max", "Max")}</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {RENT_RANGES.map(([lo, hi]) => {
            const on = f.min === String(lo) && f.max === String(hi);
            return <button type="button" key={lo} aria-pressed={on} onClick={() => set(on ? { min: "", max: "" } : { min: String(lo), max: String(hi) })} className={`${on ? "chip-on" : "chip"} !min-h-9 !px-3 !text-xs`}>{inr(lo)}–{inr(hi)}</button>;
          })}
        </div>
      </fieldset>
      {group("Seater", "sharing", [["1", "Single"], ["2", "Double"], ["3", "Triple"]])}
      {group("Room cooling", "ac", [["ac", "AC"], ["non", "Non-AC"]])}
      <label className="mt-5 flex min-h-11 items-center gap-3 font-semibold">
        <input type="checkbox" className="size-5 accent-brand" checked={!!f.open} onChange={(e) => set({ open: e.target.checked ? "1" : "" })} />
        Only with rooms available
      </label>
    </>
  );

  return (
    <div className="lg:grid lg:grid-cols-[17rem_1fr] lg:gap-8">
      <Suspense fallback={null}><SearchParamSync onSync={syncQuery} /></Suspense>
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="panel sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto">
          <div className="flex items-center justify-between"><h2 className="font-bold">Filters</h2>{count > 0 && <button onClick={clear} className="text-sm font-semibold text-brand">Clear all</button>}</div>
          {controls}
        </div>
      </aside>
      <div>
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute top-4 left-5 size-6 text-muted" />
          <label><span className="sr-only">Search by location</span>
            <input type="search" className="search-pill" placeholder="Search here" value={f.q} onChange={(e) => set({ q: e.target.value })} />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className="font-medium" role="status">{results.length} PG{results.length === 1 ? "" : "s"} found</p>
          <button className="min-h-11 font-bold text-brand lg:hidden" onClick={() => setSheet(true)}>Filters{count > 0 && ` (${count})`}</button>
          <label className="mt-1 flex basis-full justify-end lg:mt-0 lg:basis-auto"><span className="sr-only">Sort by</span>
            <select className="field min-h-10 !w-auto text-sm" value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
              <option value="">Sort: default</option><option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option><option value="availability">Most rooms available</option>
            </select>
          </label>
        </div>
        {results.length ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:gap-6">{results.map((p, i) => <div key={p.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 6) * 80}ms` }}><PropertyCard p={p} whatsapp={whatsapp} /></div>)}</div>
        ) : (
          <div className="panel mt-4 py-12 text-center">
            <p className="font-bold">{properties.length ? "No PG matches these filters." : "No PG is listed online yet."}</p>
            <p className="mt-1 text-muted">{properties.length ? "Try a wider rent range or a different room type." : "Please contact us to ask about rooms."}</p>
            {properties.length > 0 && <button onClick={clear} className="btn-primary mt-5">Clear filters</button>}
          </div>
        )}
      </div>
      {sheet && (
        <div className="fixed inset-0 z-40 flex items-end bg-black/40 lg:hidden" onClick={() => setSheet(false)}>
          <div role="dialog" aria-modal="true" aria-label="Filters" className="max-h-[85vh] w-full animate-sheet overflow-y-auto rounded-t-[2rem] bg-paper p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button autoFocus onClick={() => setSheet(false)} aria-label="Close filters" className="grid size-11 place-items-center"><Icon name="close" /></button>
            </div>
            {controls}
            <div className="sticky -bottom-5 mt-4 flex gap-3 bg-paper py-3">
              <button className="btn-ghost" onClick={clear}>Clear</button>
              <button className="btn-primary flex-1" onClick={() => setSheet(false)}>Show {results.length} result{results.length === 1 ? "" : "s"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
