"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { hasSupabase, supabase } from "@/lib/supabase";
import { Logo } from "./Chrome";

const links = [["/admin", "Overview"], ["/admin/properties", "Properties"], ["/admin/students", "Students and rent"], ["/admin/enquiries", "Enquiries"], ["/admin/reviews", "Reviews"], ["/admin/blog", "Blog"], ["/admin/settings", "Business details"]];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [state, setState] = useState<"loading" | "out" | "in" | "denied">("loading");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function check() {
    const { data } = await supabase().auth.getSession();
    if (!data.session) return setState("out");
    const admin = await supabase().rpc("is_admin");
    setState(admin.data === true ? "in" : "denied");
  }
  useEffect(() => { if (hasSupabase) check(); }, []);

  if (!hasSupabase) return (
    <div className="wrap max-w-xl py-16">
      <Logo />
      <h1 className="h-section mt-6">The owner dashboard needs Supabase</h1>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted">
        <li>Create a free project at supabase.com.</li>
        <li>Run <code>supabase/schema.sql</code> in its SQL editor.</li>
        <li>Add your owner login and set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.</li>
      </ol>
      <p className="mt-4 text-muted">The full steps are in README.md.</p>
      <Link href="/" className="btn-ghost mt-6">Back to website</Link>
    </div>
  );

  if (state === "loading") return <p className="wrap py-16 text-muted" role="status">Checking your sign-in…</p>;

  if (state !== "in") return (
    <div className="wrap max-w-md py-16">
      <Logo />
      {state === "denied" ? (
        <div className="panel mt-6">
          <p className="font-bold">This account is not an owner account.</p>
          <button className="btn-ghost mt-4" onClick={async () => { await supabase().auth.signOut(); setState("out"); }}>Sign out</button>
        </div>
      ) : (
        <form className="panel mt-6" onSubmit={async (e) => {
          e.preventDefault(); setBusy(true); setError("");
          const d = new FormData(e.currentTarget);
          const { error } = await supabase().auth.signInWithPassword({ email: String(d.get("email")), password: String(d.get("password")) });
          if (error) setError(error.message); else await check();
          setBusy(false);
        }}>
          <h1 className="text-xl font-bold">Owner sign in</h1>
          <label className="mt-4 block"><span className="label">Email</span><input name="email" type="email" required autoComplete="username" className="field" /></label>
          <label className="mt-4 block"><span className="label">Password</span><input name="password" type="password" required autoComplete="current-password" className="field" /></label>
          {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
          <button className="btn-primary mt-5 w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      )}
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="border-b border-line bg-white p-4 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between lg:block">
          <Logo />
          <button className="py-2 text-sm font-semibold text-muted lg:hidden" onClick={async () => { await supabase().auth.signOut(); setState("out"); }}>Sign out</button>
        </div>
        <nav aria-label="Dashboard" className="-mx-4 mt-3 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:mt-6 lg:flex-col lg:px-0">
          {links.map(([href, text]) => {
            const on = href === "/admin" ? path === href : path.startsWith(href);
            return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`rounded-lg px-3 py-2.5 text-sm font-semibold whitespace-nowrap ${on ? "bg-brand-soft text-brand-dark" : "text-muted"}`}>{text}</Link>;
          })}
        </nav>
        <div className="mt-8 hidden flex-col items-start gap-2 text-sm font-semibold text-muted lg:flex">
          <a href="/" target="_blank">View website</a>
          <button onClick={async () => { await supabase().auth.signOut(); setState("out"); }}>Sign out</button>
        </div>
      </aside>
      <div className="min-w-0 p-4 sm:p-8"><div className="mx-auto max-w-4xl">{children}</div></div>
    </div>
  );
}
