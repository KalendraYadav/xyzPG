import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

// Meta delivery receipts (sent / delivered / read / failed) -> Reminder Logs sheet.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (token && q.get("hub.mode") === "subscribe" && q.get("hub.verify_token") === token) return new Response(q.get("hub.challenge"));
  return new Response("Forbidden", { status: 403 });
}

export async function POST(req: Request) {
  const key = process.env.WHATSAPP_APP_SECRET, url = process.env.APPS_SCRIPT_URL, secret = process.env.APPS_SCRIPT_SECRET;
  if (!key || !url || !secret) return new Response("Not configured", { status: 503 });
  const raw = await req.text();
  const expected = Buffer.from("sha256=" + createHmac("sha256", key).update(raw).digest("hex"));
  const given = Buffer.from(req.headers.get("x-hub-signature-256") ?? "");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return new Response("Bad signature", { status: 401 });

  type Status = { id: string; status: string; errors?: { title?: string }[] };
  const body = JSON.parse(raw) as { entry?: { changes?: { value?: { statuses?: Status[] } }[] }[] };
  const statuses = (body.entry ?? []).flatMap((e) => e.changes ?? []).flatMap((c) => c.value?.statuses ?? [])
    .map((s) => ({ messageId: s.id, status: s.status, error: s.errors?.[0]?.title ?? "" }));
  if (statuses.length) {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secret, action: "deliveryStatus", payload: { statuses } }) });
    if (!res.ok) return new Response("Retry later", { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
