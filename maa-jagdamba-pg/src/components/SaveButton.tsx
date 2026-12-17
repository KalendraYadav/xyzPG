"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";

const KEY = "mjpg:saved";
const read = (): string[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
};

export function useSaved() {
  const [saved, setSaved] = useState<string[] | null>(null);
  useEffect(() => {
    const sync = () => setSaved(read());
    sync();
    window.addEventListener("mjpg:saved", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("mjpg:saved", sync); window.removeEventListener("storage", sync); };
  }, []);
  const toggle = (id: string) => {
    const now = saved ?? [];
    const next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id];
    setSaved(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); window.dispatchEvent(new Event("mjpg:saved")); } catch { /* private mode: kept for this view only */ }
  };
  return { saved, toggle };
}

export default function SaveButton({ id, name }: { id: string; name: string }) {
  const { saved, toggle } = useSaved();
  const on = saved?.includes(id) ?? false;
  return (
    <button type="button" onClick={() => toggle(id)} aria-pressed={on} aria-label={on ? `Remove ${name} from saved` : `Save ${name}`}
      className={`grid size-11 shrink-0 place-items-center rounded-full bg-white shadow-soft transition-[scale] active:scale-90 ${on ? "text-brand" : "text-ink"}`}>
      <span key={String(on)} className={on ? "animate-pop" : ""}><Icon name="heart" filled={on} /></span>
    </button>
  );
}
