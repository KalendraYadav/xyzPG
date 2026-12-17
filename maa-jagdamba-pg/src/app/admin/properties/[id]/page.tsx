"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import PropertyForm, { blank } from "@/components/PropertyForm";
import { supabase } from "@/lib/supabase";
import type { Property } from "@/lib/types";

export default function EditProperty() {
  const { id } = useParams<{ id: string }>();
  const [p, setP] = useState<Property | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (id === "new") return setP(blank());
    supabase().from("properties").select("*").eq("id", id).maybeSingle().then(({ data, error }) => (data ? setP(data as Property) : setError(error?.message ?? "Property not found.")));
  }, [id]);
  if (error) return <p role="alert" className="panel text-danger">{error}</p>;
  return p ? <PropertyForm key={p.id} initial={p} isNew={id === "new"} /> : <p className="text-muted">Loading…</p>;
}
