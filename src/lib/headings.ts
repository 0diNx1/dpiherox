export const slug = (text: string) =>
  "h-" + text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

/** Headings (# to ###) outside code blocks. */
export const headings = (md: string) =>
  [...md.replace(/(```|~~~)[\s\S]*?(\1|$)/g, "").matchAll(/^(#{1,3})\s+(.+)$/gm)].map((m) => {
    const text = m[2].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`~]|\s#+\s*$/g, "").trim();
    return { level: m[1].length, text, id: slug(text) };
  });
