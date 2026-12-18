"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Review } from "@/lib/types";
import Icon from "./Icon";

const preview = process.env.NEXT_PUBLIC_DEMO === "1";
const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

function Stars({ n }: { n: number }) {
  return (
    <span role="img" aria-label={`${n} out of 5`} className="flex items-center gap-0.5 text-xl leading-none text-[#ffb400]">
      {[1, 2, 3, 4, 5].map((i) => <span key={i} aria-hidden="true" className={i <= n ? "" : "text-white/20"}>★</span>)}
      <b className="ml-2 text-base text-white">{n}</b>
    </span>
  );
}

export default function Reviews({ reviews }: { reviews: Review[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const average = reviews.length ? (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1) : "";
  const shown = reviews.slice(0, 20);

  const centre = useCallback((i: number, smooth = true) => {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.clientWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  }, []);

  const onScroll = () => {
    const el = track.current!;
    const middle = el.scrollLeft + el.clientWidth / 2;
    let best = 0, distance = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const card = c as HTMLElement;
      const d = Math.abs(card.offsetLeft + card.clientWidth / 2 - middle);
      if (d < distance) [best, distance] = [i, d];
    });
    setActive(best);
  };
  const go = (d: number) => centre((active + d + shown.length) % shown.length);

  return (
    <section aria-labelledby="reviews-title" className="cv-auto mt-16 overflow-hidden rounded-[2rem] bg-[radial-gradient(ellipse_at_top,#12351f,#06140b_70%)] py-10 text-white sm:rounded-[2.5rem] sm:py-12">
      <div className="wrap text-center">
        <h2 id="reviews-title" className="text-2xl font-bold min-[375px]:text-3xl sm:text-4xl">What our residents say</h2>
        <p className="mt-2 text-white/70">
          {reviews.length ? `Rated ${average} out of 5 in ${reviews.length} review${reviews.length === 1 ? "" : "s"} on this website` : "Resident reviews will be published here once verified feedback opens."}
        </p>
      </div>

      {shown.length > 0 && (
        <div className="relative mt-6">
          <ul ref={track} onScroll={onScroll} tabIndex={0} aria-label="Reviews" className="scroller relative gap-6 px-[9%] pt-10 pb-6 sm:px-[calc(50%-12rem)]">
            {shown.map((r, i) => (
              <li key={r.id} className={`relative flex w-full shrink-0 snap-center flex-col rounded-3xl border bg-gradient-to-br from-[#123b22] to-[#0a2214] p-6 pt-12 transition-all duration-500 sm:w-96 ${i === active ? "scale-100 border-lemon/50" : "scale-90 border-white/10 opacity-45"}`}>
                <span aria-hidden="true" className="absolute -top-8 left-6 grid size-16 place-items-center rounded-full border-2 border-white bg-lemon text-2xl font-extrabold text-ink">{r.name.trim().charAt(0).toUpperCase()}</span>
                <span className="absolute top-4 right-5"><Stars n={r.rating} /></span>
                <p className="mt-3 text-xl font-bold">{r.name}</p>
                <p className="text-sm font-semibold text-white/60">{[r.city, r.pg_name].filter(Boolean).join(" · ") || "Resident"}</p>
                <p aria-hidden="true" className="mt-3 flex items-center gap-3 text-4xl leading-none text-white/30">“<span className="flex-1 border-t border-dotted border-white/30" /></p>
                <p className="mt-2 font-medium break-words">{r.comment}</p>
              </li>
            ))}
          </ul>
          {shown.length > 1 && (["left", "right"] as const).map((side) => (
            <button key={side} type="button" onClick={() => go(side === "left" ? -1 : 1)} aria-label={side === "left" ? "Previous review" : "Next review"}
              className={`absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/50 transition-[scale] active:scale-90 sm:grid ${side === "left" ? "left-4" : "right-4"}`}>
              <Icon name={side} className="size-6" />
            </button>
          ))}
        </div>
      )}

      <div className="wrap mt-4 max-w-xl text-center">
        {open && <ReviewForm />}
      </div>
    </section>
  );
}

function ReviewForm() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  if (!hasSupabase && !preview) return <p className="rounded-2xl bg-white/10 p-4">Online reviews are not switched on yet.</p>;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const row = { name: d.name.trim(), city: d.city.trim(), rating: Number(d.rating), comment: d.comment.trim() };
    if (row.name.length < 2) return setError("Please enter your name.");
    if (!row.rating) return setError("Please choose a star rating.");
    if (row.comment.length < 10) return setError("Please write at least 10 characters.");
    setError("");
    if (d.website || preview) return setState("done");
    setState("busy");
    const { supabase } = await import("@/lib/supabase");
    const { error } = await supabase().from("reviews").insert(row);
    if (error) { setState("idle"); return setError("Your review could not be sent. Please try again later."); }
    setState("done");
  }

  if (state === "done") return <p role="status" className="rounded-2xl bg-white/10 p-4 font-semibold">Thank you. Your review will appear after the owner approves it.</p>;
  return (
    <form onSubmit={submit} noValidate className="animate-rise rounded-3xl bg-white p-5 text-left text-ink">
      <div className="grid gap-3 sm:grid-cols-2">
        <label><span className="label">Your name</span><input name="name" maxLength={60} autoComplete="name" className="field" /></label>
        <label><span className="label">City or college (optional)</span><input name="city" maxLength={60} className="field" /></label>
      </div>
      <label className="mt-3 block"><span className="label">Rating</span>
        <select name="rating" className="field" defaultValue=""><option value="" disabled>Choose stars</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}</select>
      </label>
      <label className="mt-3 block"><span className="label">Your review</span><textarea name="comment" rows={3} maxLength={400} className="field" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-danger">{error}</p>}
      <button className="btn-primary mt-4 w-full" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Submit review"}</button>
      <p className="mt-2 text-xs text-muted">Your name and review will be public once approved.</p>
    </form>
  );
}
