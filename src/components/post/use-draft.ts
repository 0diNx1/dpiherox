"use client";
import { useEffect, useRef, useState } from "react";

export type Draft = { title: string; category_id: string; tags: string; body: string };

/** Keeps an unsent post in this browser. Nothing is sent to the server. */
export function useDraft(key: string, body: string) {
  const form = useRef<HTMLFormElement>(null);
  const [saved, setSaved] = useState<Draft | null>(null);
  const dirty = useRef(false);
  const [changes, setChanges] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setSaved(JSON.parse(raw));
    } catch {}
  }, [key]);

  useEffect(() => {
    // Wait for the restore/discard choice so the old draft is not overwritten.
    if (!dirty.current || saved || !form.current) return;
    const timer = setTimeout(() => {
      const data = Object.fromEntries(new FormData(form.current!));
      try {
        localStorage.setItem(key, JSON.stringify({ title: data.title, category_id: data.category_id, tags: data.tags, body }));
      } catch {}
    }, 800);
    return () => clearTimeout(timer);
  }, [key, body, changes, saved]);

  return {
    form,
    saved,
    touch: () => { dirty.current = true; setChanges((n) => n + 1); },
    done(discard: boolean) {
      if (discard) try { localStorage.removeItem(key); } catch {}
      setSaved(null);
    },
  };
}
