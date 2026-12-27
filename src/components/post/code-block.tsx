"use client";
import { useRef, useState } from "react";

export function CodeBlock({ children }: { children: React.ReactNode }) {
  const pre = useRef<HTMLPreElement>(null);
  const [label, setLabel] = useState("Copy");
  async function copy() {
    try {
      await navigator.clipboard.writeText(pre.current?.textContent?.replace(/\n$/, "") ?? "");
      setLabel("Copied");
    } catch {
      setLabel("Failed");
    }
    setTimeout(() => setLabel("Copy"), 2000);
  }
  return (
    <div className="relative">
      <button type="button" onClick={copy} className="absolute right-2 top-2 rounded border border-line bg-surface px-2 py-1 text-xs text-text">
        {label}
      </button>
      <pre ref={pre}>{children}</pre>
    </div>
  );
}
