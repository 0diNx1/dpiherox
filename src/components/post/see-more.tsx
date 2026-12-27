"use client";
import { useState } from "react";

/** Short preview that expands to the full post without leaving the feed. */
export function SeeMore({ preview, long, children }: { preview: string; long: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="text-sm">
      {open ? children : <p className="line-clamp-2 break-words">{preview}</p>}
      {long && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
          className="mt-1 font-semibold text-neon hover:underline">
          {open ? "See less" : "See more"}
        </button>
      )}
    </div>
  );
}
