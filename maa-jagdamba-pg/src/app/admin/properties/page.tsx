"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { publish, removeFiles } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import type { Property } from "@/lib/types";
import { GENDER, availability, cover } from "@/lib/utils";
import Photo from "@/components/Photo";

export default function Properties() {
  const [list, setList] = useState<Property[] | null>(null);
  const [error, setError] = useState("");
  const load = () => supabase().from("properties").select("*").order("name").then(({ data, error }) => (error ? setError(error.message) : setList(data as Property[])));
  useEffect(() => { load(); }, []);

  async function remove(p: Property) {
    if (!confirm(`Delete "${p.name}" and its photos? This cannot be undone.`)) return;
    const { error } = await supabase().from("properties").delete().eq("id", p.id);
    if (error) return setError(error.message);
    await removeFiles(p.media.flatMap((m) => m.paths ?? []));
    publish(); load();
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3"><h1 className="h-section">Properties</h1><Link href="/admin/properties/new" className="btn-primary btn-sm">Add PG</Link></div>
      {error && <p role="alert" className="panel mt-4 text-danger">{error}</p>}
      {list === null && !error && <p className="mt-4 text-muted">Loading…</p>}
      {list?.length === 0 && <p className="panel mt-4">No properties yet. Press <b>Add PG</b> to create the first one.</p>}
      <ul className="mt-4 space-y-3">
        {list?.map((p) => (
          <li key={p.id} className="panel flex flex-wrap items-center gap-4 !p-3">
            <div className="size-20 shrink-0 overflow-hidden rounded-xl"><Photo media={cover(p)} sizes="80px" /></div>
            <div className="min-w-40 flex-1">
              <p className="font-bold">{p.name}</p>
              <p className="text-sm text-muted">{GENDER[p.gender]} · {p.area} · {availability(p).label}</p>
              <p className={`text-xs font-bold ${p.published ? "text-brand" : "text-gold"}`}>{p.published ? "Published" : "Draft (hidden from website)"}</p>
            </div>
            <div className="flex gap-2">
              <Link href={`/admin/properties/${p.id}`} className="btn-ghost btn-sm">Edit</Link>
              <button onClick={() => remove(p)} className="btn-ghost btn-sm text-danger">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
