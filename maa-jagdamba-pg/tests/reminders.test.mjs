// Runs google-apps-script/Code.gs against an in-memory spreadsheet and a fake WhatsApp API.
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

function makeSheet() {
  const cells = [];
  const range = (r, c, nr = 1, nc = 1) => {
    const api = {
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => cells[r - 1 + i]?.[c - 1 + j] ?? "")),
      setValues: (v) => { v.forEach((row, i) => { cells[r - 1 + i] ??= []; row.forEach((x, j) => (cells[r - 1 + i][c - 1 + j] = x)); }); return api; },
      setNumberFormat: () => api, setFontWeight: () => api, setBackground: () => api, setDataValidation: () => api,
    };
    return api;
  };
  return { cells, getRange: range, getLastRow: () => cells.length, setFrozenRows() {}, getMaxRows: () => 1000 };
}
function load() {
  const sheets = {}, props = { API_SECRET: "x".repeat(32) }, sent = [];
  const clock = { now: "2026-12-08T04:30:00Z" }, api = { fail: false };
  let uuid = 0;
  const builder = { requireValueInList: () => builder, build: () => ({}) };
  class FakeDate extends Date { constructor(...a) { super(...(a.length ? a : [clock.now])); } }
  const ctx = {
    Date: FakeDate,
    SpreadsheetApp: { getActive: () => ({ setSpreadsheetTimeZone() {}, getSheetByName: (n) => sheets[n] ?? null, insertSheet: (n) => (sheets[n] = makeSheet()) }), newDataValidation: () => builder, flush() {} },
    Utilities: { formatDate: (d) => new Date(d.getTime() + 19800000).toISOString().slice(0, 10), getUuid: () => `${String(++uuid).padStart(8, "0")}-uuid` },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    UrlFetchApp: { fetch: (url, o) => { sent.push(JSON.parse(o.payload)); return { getResponseCode: () => (api.fail ? 400 : 200), getContentText: () => JSON.stringify(api.fail ? { error: { message: "Template not approved" } } : { messages: [{ id: "wamid." + sent.length }] }) }; } },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
  };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL("../google-apps-script/Code.gs", import.meta.url), "utf8"), ctx);
  ctx.setup();
  const call = (action, payload, secret = props.API_SECRET) => ctx.doPost({ postData: { contents: JSON.stringify({ secret, action, payload }) } });
  return { ctx, props, sent, clock, api, call };
}
const at = (t, day) => (t.clock.now = `${day}T04:30:00Z`);
const overview = (t) => t.call("overview").data;

const t = load();
assert.equal(t.call("overview", {}, "wrong").ok, false, "wrong secret rejected");
assert.equal(t.ctx.dueDate_("2027-01-31", 1), "2027-02-28");
assert.equal(t.ctx.dueDate_("2027-01-31", 2), "2027-03-31", "month-end clamp does not drift");
assert.equal(t.ctx.toIso_("31/02/2027"), "");

at(t, "2026-12-10");
const saved = t.call("saveStudent", { name: "Rahul Kumar", whatsapp: "9876543210", pg: "Test PG", room: "2", registered: "2026-12-10", rent: 5000, consent: true });
assert.ok(saved.ok, saved.error);
let o = overview(t);
assert.equal(o.students[0]["Rent Due Date"], "2027-01-10");
assert.equal(o.students[0]["WhatsApp Number"], "919876543210");

// Not configured: nothing is sent, reminder is shown as pending
at(t, "2027-01-07");
t.ctx.runDailyReminders();
assert.equal(t.sent.length, 0);
assert.match(overview(t).logs[0]["Error"], /not configured/);

// Configured: failure is logged, retried, then succeeds once only
Object.assign(t.props, { WA_TOKEN: "t", WA_PHONE_ID: "1", WA_TEMPLATE: "rent_reminder" });
t.api.fail = true; t.ctx.runDailyReminders();
assert.equal(overview(t).logs[0]["Status"], "Failed");
t.api.fail = false; t.ctx.runDailyReminders(); t.ctx.runDailyReminders();
assert.equal(t.sent.length, 2, "one failed attempt + one success, no duplicate");
assert.deepEqual(t.sent[1].template.components[0].parameters.map((p) => p.text), ["Rahul Kumar", "₹5,000", "10 January 2027"]);
assert.equal(overview(t).logs[0]["Status"], "Sent");

t.call("deliveryStatus", { statuses: [{ messageId: "wamid.2", status: "read" }, { messageId: "wamid.2", status: "delivered" }] });
assert.equal(overview(t).logs[0]["Status"], "Read", "late receipts never downgrade");

at(t, "2027-01-10"); t.ctx.runDailyReminders();
assert.equal(t.sent.length, 3, "due-date reminder");
at(t, "2027-01-13"); t.ctx.runDailyReminders();
assert.equal(t.sent.length, 4, "overdue reminder");

o = overview(t);
assert.equal(o.students[0]["Payment Status"], "Overdue");
t.call("markPaid", { scheduleId: o.schedule.find((r) => r["Due Date"] === "2027-01-10")["Schedule ID"] });
o = overview(t);
assert.equal(o.students[0]["Rent Due Date"], "2027-02-10");
assert.equal(o.payments.length, 1);
at(t, "2027-01-14"); t.ctx.runDailyReminders();
assert.equal(t.sent.length, 4, "nothing after payment");

// No consent: never sent
t.call("saveStudent", { name: "=HYPERLINK(1)", whatsapp: "9123456780", registered: "2026-12-14", rent: 4000, consent: false });
t.ctx.runDailyReminders();
assert.equal(t.sent.length, 4);
assert.ok(overview(t).students.some((s) => s["Student Name"].startsWith("'=")), "formula text neutralised");
console.log("Rent reminder logic: all checks passed");

const old = load();
at(old, "2026-12-08");
old.call("saveStudent", { name: "Long Stay", whatsapp: "9000000001", registered: "2025-03-20", rent: 4500, consent: true });
assert.deepEqual(overview(old).schedule.map((r) => r["Due Date"]), ["2026-11-20", "2026-12-20"], "no years of back-dated rent");
at(old, "2027-03-01"); // script not run for months: gap is still filled
assert.deepEqual(overview(old).schedule.map((r) => r["Due Date"]), ["2026-11-20", "2026-12-20", "2027-01-20", "2027-02-20", "2027-03-20"]);
console.log("Existing-resident onboarding: passed");
