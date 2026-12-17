"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { date, sheet, type Rent } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import type { Property } from "@/lib/types";
import { availableRooms, inr } from "@/lib/utils";

export default function Overview() {
  const [properties, setProperties] = useState<Property[] | null>(null);
  const [rent, setRent] = useState<Rent | null>(null);
  const [rentError, setRentError] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    supabase().from("properties").select("*").then(({ data, error }) => (error ? setError(error.message) : setProperties(data as Property[])));
    sheet("overview").then(setRent).catch((e) => setRentError(e.message === "not_configured" ? "The Google Sheet is not connected yet. See google-apps-script/SETUP.md." : e.message));
  }, []);

  const available = properties?.reduce((n, p) => n + availableRooms(p), 0);
  const total = properties?.reduce((n, p) => n + p.rooms.reduce((m, r) => m + r.total, 0), 0);
  const upcoming = rent?.schedule.filter((r) => r["Due Date"] >= rent.today).sort((a, b) => a["Due Date"].localeCompare(b["Due Date"]));
  const overdue = rent?.schedule.filter((r) => r["Due Date"] < rent.today);
  const soon = rent && upcoming?.filter((r) => (Date.parse(r["Due Date"]) - Date.parse(rent.today)) / 86400000 <= 7);
  const stats: [string, number | string | undefined][] = [
    ["PG properties", properties?.length], ["Available rooms", available],
    ["Occupied rooms", total === undefined ? undefined : total - available!],
    ["Registered students", rent?.students.length], ["Rent due in 7 days", soon?.length], ["Overdue payments", overdue?.length],
  ];

  return (
    <>
      <h1 className="h-section">Overview</h1>
      {error && <p role="alert" className="panel mt-4 text-danger">{error}</p>}
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map(([k, v]) => <div key={k} className="panel"><dt className="text-sm text-muted">{k}</dt><dd className="mt-1 text-3xl font-extrabold">{v ?? "—"}</dd></div>)}
      </dl>
      {rentError && <p className="panel mt-4 text-muted">{rentError}</p>}
      {rent && (
        <section className="panel mt-4">
          <div className="flex items-center justify-between"><h2 className="font-bold">Pending rent</h2><Link href="/admin/students" className="text-sm font-semibold text-brand">Manage</Link></div>
          {rent.schedule.length === 0 && <p className="mt-2 text-muted">No pending rent.</p>}
          <ul>{[...rent.schedule].sort((a, b) => a["Due Date"].localeCompare(b["Due Date"])).slice(0, 8).map((r) => (
            <li key={r["Schedule ID"]} className="flex justify-between gap-3 border-t border-line py-3 first:border-0">
              <span className="font-semibold">{r["Student Name"]}</span>
              <span className={r["Due Date"] < rent.today ? "font-semibold text-danger" : "text-muted"}>{inr(Number(r["Amount"]))} · {date(r["Due Date"])}</span>
            </li>
          ))}</ul>
        </section>
      )}
    </>
  );
}
