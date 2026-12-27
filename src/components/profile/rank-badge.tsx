const ranks = [[1000, "Elite", "text-amber-500"], [100, "Researcher", "text-cyan"], [25, "Contributor", "text-neon"], [-Infinity, "Newbie", "text-muted"]] as const;

/** Staff role wins; otherwise the rank follows reputation. */
export function RankBadge({ reputation, role }: { reputation: number; role: string }) {
  if (role === "admin") return null; // admins are not labelled publicly
  const [, label, color] = role === "moderator" ? [0, "Moderator", "text-fuchsia-500"]
    : ranks.find(([min]) => reputation >= min)!;
  return <span className={`inline-block rounded border border-current px-1.5 text-[10px] font-semibold uppercase leading-4 ${color}`}>{label}</span>;
}
