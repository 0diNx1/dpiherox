"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="py-20">
      <h1 className="text-2xl font-bold">Could not load data</h1>
      <p className="mt-2 text-muted">Check your Supabase keys and that the migration was applied.</p>
      <button onClick={reset} className="mt-4 rounded border border-line px-4 py-2">Try again</button>
    </div>
  );
}
