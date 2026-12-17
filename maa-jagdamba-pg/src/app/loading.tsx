export default function Loading() {
  return <div className="wrap py-10" role="status"><span className="sr-only">Loading</span><div className="h-8 w-56 rounded-lg bg-line" /><div className="mt-6 grid gap-5 sm:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="aspect-[4/3] rounded-2xl bg-line" />)}</div></div>;
}
