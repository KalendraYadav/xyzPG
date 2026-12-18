import { RENT_RANGES, inr } from "@/lib/utils";
import Icon from "./Icon";

/** Plain GET form: works before JavaScript loads and hands the choices to /explore. */
export default function SearchPanel({ areas }: { areas: string[] }) {
  const select = (name: string, label: string, options: [string, string][]) => (
    <label className="min-w-0"><span className="label">{label}</span>
      <select name={name} className="field !bg-olive !px-3.5 sm:!px-4">{options.map(([v, t]) => <option key={t} value={v}>{t}</option>)}</select>
    </label>
  );
  return (
    <form action="/explore" role="search" className="card grid grid-cols-1 gap-3 !p-4 min-[375px]:grid-cols-2 sm:grid-cols-3 sm:!p-5 lg:grid-cols-[1.2fr_1fr_1.3fr_1fr_1fr_auto] lg:items-end">
      <h2 className="col-span-full text-lg font-semibold">Search your PG</h2>
      {select("area", "Location", [["", "All locations"], ...areas.map((a): [string, string] => [a, a])])}
      {select("gender", "Gender", [["", "Any"], ["boys", "Boys"], ["girls", "Girls"], ["unisex", "Unisex"]])}
      <label className="min-w-0"><span className="label">Rent range</span>
        <select name="rent" className="field !bg-olive !px-3.5 sm:!px-4">
          <option value="">Any rent</option>
          {RENT_RANGES.map(([lo, hi]) => <option key={lo} value={`${lo}-${hi}`}>{inr(lo)}–{inr(hi)}</option>)}
        </select>
      </label>
      {select("sharing", "Seater", [["", "Any"], ["1", "Single"], ["2", "Double"], ["3", "Triple"]])}
      {select("ac", "AC / Non-AC", [["", "Either"], ["ac", "AC"], ["non", "Non-AC"]])}
      <button className="btn-primary col-span-full sm:col-span-1 sm:self-end"><Icon name="search" />Search</button>
    </form>
  );
}
