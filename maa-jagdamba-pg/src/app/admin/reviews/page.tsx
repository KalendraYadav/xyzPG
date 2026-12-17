"use client";
import { useEffect, useState } from "react";
import { publish } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import type { Review } from "@/lib/types";

export default function ManageReviews() {
  const [list, setList] = useState<Review[] | null>(null);
  const [error, setError] = useState("");
  const load = () => supabase().from("reviews").select("*").order("created_at", { ascending: false }).limit(300)
    .then(({ data, error }) => (error ? setError(error.message) : setList(data as Review[])));
  useEffect(() => { load(); }, []);
  const act = async (q: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await q;
    if (error) setError(error.message); else publish();
    load();
  };
  return (
    <>
      <h1 className="h-section">Reviews</h1>
      <p className="mt-1 text-muted">Approve genuine reviews, including critical ones. Delete spam and abuse.</p>
      {error && <p role="alert" className="panel mt-4 text-danger">{error}</p>}
      {list === null && !error && <p className="mt-4 text-muted">Loading…</p>}
      {list?.length === 0 && <p className="panel mt-4 text-muted">No reviews yet.</p>}
      <ul className="mt-4 space-y-3">{list?.map((r) => (
        <li key={r.id} className="panel">
          <p className="font-bold">{r.name} · {"★".repeat(r.rating)} <span className={`ml-2 text-xs ${r.approved ? "text-brand" : "text-gold"}`}>{r.approved ? "Published" : "Waiting for approval"}</span></p>
          <p className="text-sm text-muted">{[r.city, new Date(r.created_at).toLocaleDateString("en-IN")].filter(Boolean).join(" · ")}</p>
          <p className="mt-2 break-words whitespace-pre-line">{r.comment}</p>
          <div className="mt-3 flex gap-2">
            <button className={r.approved ? "btn-ghost btn-sm" : "btn-primary btn-sm"} onClick={() => act(supabase().from("reviews").update({ approved: !r.approved }).eq("id", r.id))}>{r.approved ? "Hide" : "Approve"}</button>
            <button className="btn-ghost btn-sm text-danger" onClick={() => confirm("Delete this review?") && act(supabase().from("reviews").delete().eq("id", r.id))}>Delete</button>
          </div>
        </li>
      ))}</ul>
    </>
  );
}
