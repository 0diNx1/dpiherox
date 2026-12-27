"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange" | "value"> & {
  value: string; onValue: (v: string) => void;
};

export function MentionTextarea({ value, onValue, ...rest }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [caret, setCaret] = useState(0);
  const [names, setNames] = useState<string[]>([]);
  const query = value.slice(0, caret).match(/(?:^|\s)@([A-Za-z0-9_]{1,30})$/)?.[1];

  useEffect(() => {
    setNames([]);
    if (!query) return;
    let stale = false;
    const timer = setTimeout(async () => {
      const { data } = await createClient().from("profiles").select("username")
        .ilike("username", `${query.replace(/_/g, "\\_")}%`).limit(5);
      if (!stale) setNames(data?.map((u) => u.username) ?? []);
    }, 200);
    return () => { stale = true; clearTimeout(timer); };
  }, [query]);

  function pick(name: string) {
    const start = caret - query!.length;
    onValue(`${value.slice(0, start)}${name} ${value.slice(caret)}`);
    setCaret(0);
    setNames([]);
    ref.current?.focus();
  }

  return (
    <div>
      <textarea {...rest} ref={ref} value={value}
        onChange={(e) => { onValue(e.target.value); setCaret(e.target.selectionStart); }}
        onSelect={(e) => setCaret(e.currentTarget.selectionStart)} />
      {names.length > 0 && (
        <ul aria-label="Mention suggestions" className="flex flex-wrap gap-2 py-1">
          {names.map((n) => (
            <li key={n}>
              <button type="button" onClick={() => pick(n)} className="rounded-full border border-line px-3 py-1 text-sm text-neon">@{n}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
