"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { waLink } from "@/lib/utils";

type Enquiry = { id: string; created_at: string; name: string; mobile: string; pg_name: string; room_type: string; message: string; handled: boolean };

export default function Enquiries() {
  const [list, setList] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");
  const load = () => supabase().from("enquiries").select("*").order("created_at", { ascending: false }).limit(200)
    .then(({ data, error }) => (error ? setError(error.message) : setList(data as Enquiry[])));
  useEffect(() => { load(); }, []);
  const act = async (q: PromiseLike<{ error: { message: string } | null }>) => { const { error } = await q; if (error) setError(error.message); load(); };

  return (
    <>
      <h1 className="h-section">Enquiries</h1>
      {error && <p role="alert" className="panel mt-4 text-danger">{error}</p>}
      {list === null && !error && <p className="mt-4 text-muted">Loading…</p>}
      {list?.length === 0 && <p className="panel mt-4 text-muted">No enquiries yet.</p>}
      <ul className="mt-4 space-y-3">{list?.map((e) => (
        <li key={e.id} className={`panel ${e.handled ? "opacity-60" : ""}`}>
          <p className="font-bold">{e.name} · <a href={`tel:+91${e.mobile}`}>{e.mobile}</a></p>
          <p className="text-sm text-muted">{[e.pg_name || "Any PG", e.room_type, new Date(e.created_at).toLocaleString("en-IN")].filter(Boolean).join(" · ")}</p>
          {e.message && <p className="mt-2 whitespace-pre-line">{e.message}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <a className="btn-primary btn-sm" target="_blank" rel="noopener noreferrer" href={waLink(e.mobile, `Hello ${e.name}, thank you for your enquiry with Maa Jagdamba PG.`)}>Reply on WhatsApp</a>
            <button className="btn-ghost btn-sm" onClick={() => act(supabase().from("enquiries").update({ handled: !e.handled }).eq("id", e.id))}>{e.handled ? "Reopen" : "Mark handled"}</button>
            <button className="btn-ghost btn-sm text-danger" onClick={() => confirm("Delete this enquiry?") && act(supabase().from("enquiries").delete().eq("id", e.id))}>Delete</button>
          </div>
        </li>
      ))}</ul>
    </>
  );
}
