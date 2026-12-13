"use client";
export default function AppError({ error, reset }: { error: Error; reset: () => void }) {
  return (<div className="card mx-auto mt-10 max-w-lg text-center"><h2 className="h3">This page could not load</h2><p className="mt-2 text-muted">{error.message || "Unexpected error."}</p><button className="btn-navy mt-4" onClick={reset}>Try again</button></div>);
}
