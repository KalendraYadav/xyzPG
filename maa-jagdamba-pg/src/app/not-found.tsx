import Link from "next/link";
export default function NotFound() {
  return <div className="wrap py-24 text-center"><h1 className="h-page">Page not found</h1><p className="mt-2 text-muted">The property may no longer be listed.</p><Link href="/explore" className="btn-primary mt-6">Explore PGs</Link></div>;
}
