import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/supabase";

// Proxy to the owner's Google Sheet. The shared secret never reaches the browser.
const ACTIONS = new Set(["overview", "saveStudent", "deactivateStudent", "markPaid", "logManualReminder", "runReminders"]);

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) return NextResponse.json({ error: "Please sign in as the owner." }, { status: 401 });
  const url = process.env.APPS_SCRIPT_URL, secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const { action, payload } = await req.json().catch(() => ({}));
  if (!ACTIONS.has(action)) return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secret, action, payload }), cache: "no-store" });
    const body = await res.json();
    if (!body.ok) return NextResponse.json({ error: body.error || "The sheet rejected the request." }, { status: 502 });
    return NextResponse.json(body.data);
  } catch {
    return NextResponse.json({ error: "Could not reach the Google Sheet. Check the Apps Script deployment." }, { status: 502 });
  }
}
