"use client";
import { Bold, Code, Link2, List } from "lucide-react";

const tools = [
  { label: "Bold", Icon: Bold, wrap: (s: string) => `**${s || "bold text"}**` },
  { label: "Code block", Icon: Code, wrap: (s: string) => `\n\`\`\`\n${s || "code"}\n\`\`\`\n` },
  { label: "Link", Icon: Link2, wrap: (s: string) => `[${s || "link text"}](https://)` },
  { label: "List", Icon: List, wrap: (s: string) => `\n${(s || "item").replace(/^/gm, "- ")}\n` },
];

/** Formats the selected text of the textarea inside the same form. */
export function Toolbar({ onChange }: { onChange: (v: string) => void }) {
  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-2">
      {tools.map(({ label, Icon, wrap }) => (
        <button key={label} type="button" aria-label={label} title={label} className="btn"
          onClick={(e) => {
            const area = e.currentTarget.closest("form")?.querySelector("textarea");
            if (!area) return;
            const { selectionStart: a, selectionEnd: b, value } = area;
            const insert = wrap(value.slice(a, b));
            onChange(value.slice(0, a) + insert + value.slice(b));
            requestAnimationFrame(() => { area.focus(); area.setSelectionRange(a, a + insert.length); });
          }}>
          <Icon size={15} />
        </button>
      ))}
    </div>
  );
}
