// Applies supabase/schema.sql to an embedded Postgres (with stand-ins for Supabase's auth/storage) and checks access rules.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const db = new PGlite();
await db.exec(`
  create role anon; create role authenticated;
  create schema auth; create table auth.users(id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true),'')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  create schema storage;
  create table storage.buckets(id text primary key, name text, public bool, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects(id serial, bucket_id text); alter table storage.objects enable row level security;
`);
const schema = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
await db.exec(schema);
await db.exec(schema); // re-runnable
const owner = "00000000-0000-0000-0000-000000000001", stranger = "00000000-0000-0000-0000-000000000002";
await db.exec(`insert into auth.users values ('${owner}'),('${stranger}'); insert into public.admins values ('${owner}');
  insert into public.properties(slug,name,gender,published) values ('live','Live PG','boys',true),('draft','Draft PG','girls',false);`);
const as = async (role, uid = "") => { await db.exec(`reset role; select set_config('test.uid','${uid}',false); set role ${role};`); };
const count = async (sql) => (await db.query(sql)).rows.length;
const enquiry = "insert into public.enquiries(name,mobile) values ('Test User','9876543210')";

await as("anon");
assert.equal(await count("select * from public.properties"), 1, "visitors see only published");
await db.exec(enquiry);
await assert.rejects(db.query("select * from public.enquiries"), /permission denied/);
await assert.rejects(db.query("select * from public.admins"), /permission denied/);
await assert.rejects(db.query("update public.properties set name='x y'"), /permission denied/);

await as("authenticated", stranger);
assert.equal(await count("select * from public.enquiries"), 0, "signed-in non-admin sees no enquiries");
assert.equal(await count("select * from public.properties"), 1);
assert.equal(await count("update public.properties set name='hacked' returning id"), 0);
await assert.rejects(db.query("insert into public.properties(slug,name,gender) values ('z','Zed','boys')"), /row-level security/);

await as("authenticated", owner);
assert.equal(await count("select * from public.properties"), 2);
assert.equal(await count("select * from public.enquiries"), 1);
assert.equal(await count("update public.properties set name='Renamed' where slug='live' returning id"), 1);

await as("anon");
await db.exec(enquiry); await db.exec(enquiry);
await assert.rejects(db.exec(enquiry), /Too many enquiries/);
// Reviews and blog
await as("anon");
await db.exec("insert into public.reviews(name,rating,comment,approved) values ('Visitor',5,'A long enough comment',true)");
assert.equal(await count("select * from public.reviews"), 0, "visitor cannot self-approve");
await assert.rejects(db.query("update public.reviews set approved=true"), /permission denied/);
await assert.rejects(db.query("insert into public.posts(slug,title) values ('spam','Spam post')"), /permission denied/);
assert.equal(await count("select * from public.posts"), 4, "starter articles added once");
await as("authenticated", stranger);
assert.equal(await count("update public.reviews set approved=true returning id"), 0);
await as("authenticated", owner);
assert.equal(await count("update public.reviews set approved=true returning id"), 1);
await db.exec("update public.posts set published=false where slug='how-to-choose-a-pg'");
await as("anon");
assert.equal(await count("select * from public.reviews"), 1);
assert.equal(await count("select * from public.posts"), 3, "drafts hidden");
console.log("Database access rules: all checks passed");
