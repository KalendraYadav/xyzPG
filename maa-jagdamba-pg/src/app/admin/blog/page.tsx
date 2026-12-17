"use client";
import { useEffect, useState } from "react";
import { publish } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import type { Post } from "@/lib/types";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function ManageBlog() {
  const [list, setList] = useState<Post[] | null>(null);
  const [editing, setEditing] = useState<Partial<Post> | null>(null);
  const [error, setError] = useState("");
  const load = () => supabase().from("posts").select("*").order("published_at", { ascending: false })
    .then(({ data, error }) => (error ? setError(error.message) : setList(data as Post[])));
  useEffect(() => { load(); }, []);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const title = String(f.get("title")).trim();
    if (title.length < 4) return setError("Enter a longer title.");
    const id = editing?.id ?? crypto.randomUUID();
    const { error } = await supabase().from("posts").upsert({
      id, title,
      slug: editing?.slug || slugify(title) || `post-${id.slice(0, 8)}`,
      excerpt: String(f.get("excerpt")).trim(), body: String(f.get("body")).trim(), published: f.get("published") === "on",
      published_at: editing?.published_at ?? new Date().toISOString(), updated_at: new Date().toISOString(),
    });
    if (error) return setError(error.message.includes("duplicate") ? "Another article already has this title." : error.message);
    setError(""); setEditing(null); publish(); load();
  }
  async function remove(p: Post) {
    if (!confirm(`Delete "${p.title}"?`)) return;
    const { error } = await supabase().from("posts").delete().eq("id", p.id);
    if (error) setError(error.message); else publish();
    load();
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3"><h1 className="h-section">Blog</h1>{!editing && <button className="btn-primary btn-sm" onClick={() => setEditing({})}>New article</button>}</div>
      {error && <p role="alert" className="panel mt-4 text-danger">{error}</p>}
      {editing ? (
        <form onSubmit={save} className="panel mt-4">
          <label className="block"><span className="label">Title</span><input name="title" maxLength={140} defaultValue={editing.title} className="field" /></label>
          <label className="mt-4 block"><span className="label">Short summary (shown in Google results)</span><textarea name="excerpt" maxLength={220} rows={2} defaultValue={editing.excerpt} className="field" /></label>
          <label className="mt-4 block"><span className="label">Article (blank line between parts; start a heading with ## and a bullet with -)</span><textarea name="body" rows={16} defaultValue={editing.body} className="field" /></label>
          <label className="mt-3 flex items-center gap-2.5 font-semibold"><input name="published" type="checkbox" className="size-5 accent-brand" defaultChecked={editing.published} />Show on website</label>
          <div className="mt-4 flex gap-2"><button className="btn-primary">Save</button><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button></div>
        </form>
      ) : (
        <ul className="mt-4 space-y-3">
          {list?.length === 0 && <li className="panel text-muted">No articles yet.</li>}
          {list?.map((p) => (
            <li key={p.id} className="panel flex flex-wrap items-center justify-between gap-3">
              <div><p className="font-bold">{p.title}</p><p className={`text-xs font-bold ${p.published ? "text-brand" : "text-gold"}`}>{p.published ? "Published" : "Draft"}</p></div>
              <div className="flex gap-2"><button className="btn-ghost btn-sm" onClick={() => setEditing(p)}>Edit</button><button className="btn-ghost btn-sm text-danger" onClick={() => remove(p)}>Delete</button></div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
