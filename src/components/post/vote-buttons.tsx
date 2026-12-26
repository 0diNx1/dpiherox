import { vote } from "@/lib/actions/social";

export function VoteButtons({ kind, target, score, mine, disabled }: {
  kind: "post" | "comment"; target: string; score: number; mine?: number; disabled: boolean;
}) {
  const button = (v: number, label: string) => (
    <button name="value" value={v} disabled={disabled} aria-pressed={mine === v}
      aria-label={v === 1 ? "Upvote" : "Downvote"}
      className={`px-2 py-1 disabled:opacity-40 ${mine === v ? "text-neon" : "text-muted"}`}>{label}</button>
  );
  return (
    <form action={vote} className="inline-flex items-center gap-1 font-mono">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="target" value={target} />
      {button(1, "▲")}<span>{score}</span>{button(-1, "▼")}
    </form>
  );
}
