"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="wrap py-24 text-center"><h1 className="h-page">Something went wrong</h1><p className="mt-2 text-muted">We could not load this page. Please try again.</p><button onClick={reset} className="btn-primary mt-6">Try again</button></div>;
}
