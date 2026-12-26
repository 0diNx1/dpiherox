import { isAvatar } from "@/lib/links";

export function Avatar({ url, name, size = 40 }: { url: string | null; name: string; size?: number }) {
  return isAvatar(url) ? (
    <img src={url} alt={`${name} avatar`} width={size} height={size}
      className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-surface font-mono text-neon"
      style={{ width: size, height: size }}>{name[0]?.toUpperCase()}</span>
  );
}
