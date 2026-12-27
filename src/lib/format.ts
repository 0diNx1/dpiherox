export function ago(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return s < 2592000 ? `${Math.floor(s / 86400)} d ago` : iso.slice(0, 10);
}

/** Rough plain-text preview of Markdown. React escapes the result. */
export const excerpt = (md: string) =>
  md.replace(/(```|~~~)[\s\S]*?(\1|$)|!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|]/g, "").replace(/\s+/g, " ").trim().slice(0, 160);
