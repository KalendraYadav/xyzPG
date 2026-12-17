"use client";
import { useEffect, useState } from "react";
import { date, sheet, type Rent, type Row } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import { inr, waLink } from "@/lib/utils";

const reminderText = (r: Row) =>
  `Hello ${r["Student Name"].split(" ")[0]},\n\nThis is a friendly reminder that your monthly PG rent of ${inr(Number(r["Amount"]))} is due on ${new Date(r["Due Date"] + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}.\n\nPlease complete your payment on time.\n\nThank you,\nMaa Jagdamba PG`;

export default function Students() {
  const [data, setData] = useState<Rent | null>(null);
  const [pgs, setPgs] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [tab, setTab] = useState<"students" | "rent" | "payments" | "reminders">("students");

  const load = () => sheet("overview").then(setData).catch((e) => setError(e.message));
  useEffect(() => {
    load();
    supabase().from("properties").select("name").order("name").then(({ data }) => setPgs((data ?? []).map((p) => p.name)));
  }, []);

  async function run(action: string, payload: unknown, done: string) {
    setBusy(true); setError(""); setNotice("");
    try { await sheet(action, payload); setNotice(done); await load(); return true; }
    catch (e) { setError((e as Error).message); return false; }
    finally { setBusy(false); }
  }

  if (error === "not_configured") return (
    <><h1 className="h-section">Students and rent</h1><div className="panel mt-4">
      <p className="font-bold">Connect your Google Sheet to use this page.</p>
      <p className="mt-1 text-muted">Follow <code>google-apps-script/SETUP.md</code>, then set <code>APPS_SCRIPT_URL</code> and <code>APPS_SCRIPT_SECRET</code> on your host. Student data stays in your private sheet.</p>
    </div></>
  );

  const students = data?.students ?? [];
  const schedule = [...(data?.schedule ?? [])].sort((a, b) => a["Due Date"].localeCompare(b["Due Date"]));
  const empty = (t: string) => <p className="panel text-muted">{t}</p>;
  const item = "panel flex flex-wrap items-center justify-between gap-3 !p-4";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-section">Students and rent</h1>
        <button className="btn-primary btn-sm" onClick={() => setEditing({})} disabled={!data}>Add student</button>
      </div>
      {data && !data.whatsappReady && <p className="mt-3 rounded-xl bg-ivory p-3 text-sm">Automatic WhatsApp sending is not set up. Use <b>Remind</b> to send each message yourself.</p>}
      {error && <p role="alert" className="panel mt-3 text-danger">{error}</p>}
      <div role="status">{notice && <p className="mt-3 text-sm font-semibold text-brand">{notice}</p>}</div>

      {editing && (
        <form key={editing["Student ID"] ?? "new"} className="panel mt-4" onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const ok = await run("saveStudent", { ...Object.fromEntries(f), id: editing["Student ID"], consent: f.get("consent") === "on" }, "Student saved.");
          if (ok) setEditing(null);
        }}>
          <h2 className="text-lg font-bold">{editing["Student ID"] ? "Edit student" : "New student"}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label><span className="label">Student name</span><input name="name" required className="field" defaultValue={editing["Student Name"]} /></label>
            <label><span className="label">WhatsApp number</span><input name="whatsapp" type="tel" required className="field" defaultValue={editing["WhatsApp Number"]} /></label>
            <label><span className="label">PG</span><input name="pg" list="pgs" className="field" defaultValue={editing["PG Name"]} /><datalist id="pgs">{pgs.map((p) => <option key={p} value={p} />)}</datalist></label>
            <label><span className="label">Room number</span><input name="room" className="field" defaultValue={editing["Room Number"]} /></label>
            <label><span className="label">Registration date</span><input name="registered" type="date" required className="field" defaultValue={editing["Registration Date"]} /></label>
            <label><span className="label">Monthly rent ₹</span><input name="rent" type="number" min={1} required className="field" defaultValue={editing["Monthly Rent"]} /></label>
          </div>
          <label className="mt-3 flex items-start gap-3 text-sm"><input name="consent" type="checkbox" className="mt-0.5 size-5 accent-brand" defaultChecked={editing["WhatsApp Consent"] === "Yes"} />The student has agreed to receive rent reminders on WhatsApp.</label>
          <p className="mt-2 text-sm text-muted">The first rent is due one month after registration, then monthly on the same date.</p>
          <div className="mt-4 flex gap-2"><button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button></div>
        </form>
      )}

      <div className="mt-5 flex gap-2 overflow-x-auto">
        {([["students", "Students"], ["rent", "Pending rent"], ["payments", "Payments"], ["reminders", "Reminders"]] as const).map(([k, t]) => (
          <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)} className={tab === k ? "chip-on" : "chip"}>{t}</button>
        ))}
      </div>
      {!data && !error && <p className="mt-4 text-muted">Loading from Google Sheets…</p>}

      {data && <div className="mt-4 space-y-3">
        {tab === "students" && (students.length ? students.map((s) => (
          <div key={s["Student ID"]} className={item}>
            <div>
              <p className="font-bold">{s["Student Name"]}</p>
              <p className="text-sm text-muted">{[s["PG Name"], s["Room Number"] && `Room ${s["Room Number"]}`, inr(Number(s["Monthly Rent"]))].filter(Boolean).join(" · ")}</p>
              <p className="text-sm">Next due {date(s["Rent Due Date"])} · <b className={s["Payment Status"] === "Overdue" ? "text-danger" : "text-brand"}>{s["Payment Status"]}</b></p>
            </div>
            <div className="flex gap-2">
              <button className="btn-ghost btn-sm" onClick={() => { setEditing(s); window.scrollTo({ top: 0 }); }}>Edit</button>
              <button className="btn-ghost btn-sm text-danger" disabled={busy} onClick={() => confirm(`Remove ${s["Student Name"]}? Payment history is kept in the sheet.`) && run("deactivateStudent", { id: s["Student ID"] }, "Student removed.")}>Remove</button>
            </div>
          </div>
        )) : empty("No students registered yet."))}

        {tab === "rent" && (schedule.length ? schedule.map((r) => {
          const s = students.find((x) => x["Student ID"] === r["Student ID"]);
          const link = s ? waLink(s["WhatsApp Number"], reminderText(r)) : "";
          return (
            <div key={r["Schedule ID"]} className={item}>
              <div><p className="font-bold">{r["Student Name"]}</p><p className={`text-sm ${r["Due Date"] < data.today ? "font-semibold text-danger" : "text-muted"}`}>{inr(Number(r["Amount"]))} due {date(r["Due Date"])}</p></div>
              <div className="flex gap-2">
                {link && <a className="btn-ghost btn-sm" href={link} target="_blank" rel="noopener noreferrer" onClick={() => setTimeout(() => confirm(`Did you send the message to ${r["Student Name"]}? OK records it.`) && run("logManualReminder", { scheduleId: r["Schedule ID"] }, "Reminder recorded."), 800)}>Remind</a>}
                <button className="btn-primary btn-sm" disabled={busy} onClick={() => confirm(`Mark ${inr(Number(r["Amount"]))} from ${r["Student Name"]} as paid?`) && run("markPaid", { scheduleId: r["Schedule ID"] }, "Payment recorded.")}>Mark paid</button>
              </div>
            </div>
          );
        }) : empty("No pending rent."))}

        {tab === "payments" && (data.payments.length ? data.payments.map((p) => (
          <div key={p["Payment ID"]} className={item}><p className="font-bold">{p["Student Name"]}</p><p className="text-sm text-muted">{inr(Number(p["Amount"]))} for {date(p["Due Date"])} · paid {date(p["Paid On"])}</p></div>
        )) : empty("No payments recorded yet."))}

        {tab === "reminders" && <>
          <button className="btn-ghost btn-sm" disabled={busy} onClick={() => run("runReminders", {}, "Reminder check finished.")}>Run reminder check now</button>
          {data.logs.length ? data.logs.map((l) => (
            <div key={l["Log Key"]} className={item}>
              <div><p className="font-bold">{l["Student Name"]}</p><p className="text-sm text-muted">Rent of {date(l["Due Date"])}{l["Error"] && ` · ${l["Error"]}`}</p></div>
              <span className={`text-sm font-bold ${l["Status"] === "Failed" ? "text-danger" : l["Status"] === "Pending" ? "text-gold" : "text-brand"}`}>{l["Status"]}</span>
            </div>
          )) : empty("No reminders yet.")}
        </>}
      </div>}
    </>
  );
}
