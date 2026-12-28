"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  const url = `${usePathname()}?${useSearchParams()}`;
  const [failedAt] = useState(url);

  // Choosing another tab or page must not leave this screen stuck.
  useEffect(() => {
    if (url !== failedAt) window.location.reload();
  }, [url, failedAt]);

  return (
    <div className="py-20">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-muted">The page could not be loaded.</p>
      {error.digest && <p className="mt-1 font-mono text-sm text-muted">Error ID: {error.digest}</p>}
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => window.location.reload()} className="btn">Try again</button>
        <a href="/forum" className="btn">Back to the forum</a>
      </div>
    </div>
  );
}
