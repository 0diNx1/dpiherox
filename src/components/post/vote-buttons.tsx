"use client";
import { useEffect, useState, useTransition } from "react";
import { ArrowBigDown, ArrowBigUp, Heart } from "lucide-react";
import { toast } from "sonner";
import { vote } from "@/lib/actions/social";

export function VoteButtons({ kind, target, score, mine, disabled, variant = "arrows" }: {
  kind: "post" | "comment"; target: string; score: number; mine?: number; disabled?: boolean;
  variant?: "arrows" | "like";
}) {
  const [state, setState] = useState({ score, mine: mine ?? 0 });
  const [pending, start] = useTransition();
  useEffect(() => setState({ score, mine: mine ?? 0 }), [score, mine]);

  function cast(value: 1 | -1) {
    const before = state;
    const next = before.mine === value ? 0 : value;
    setState({ score: before.score - before.mine + next, mine: next }); // show at once
    start(async () => {
      const result = await vote(kind, target, value);
      if (result.error) {
        setState(before);
        toast.error(result.error);
      }
    });
  }

  const button = (value: 1 | -1, label: string, children: React.ReactNode, style: string) => (
    <button type="button" disabled={disabled || pending} onClick={() => cast(value)}
      aria-pressed={state.mine === value} aria-label={label}
      title={disabled ? "You cannot vote here (log in, and not on your own content)" : label}
      className={`flex items-center gap-1.5 transition-colors disabled:cursor-not-allowed ${state.mine === value ? "text-neon" : "text-muted hover:text-neon"} ${style}`}>
      {children}
    </button>
  );
  const fill = (value: number) => (state.mine === value ? "currentColor" : "none");

  if (variant === "like") {
    return button(1, "Like", <><Heart size={15} fill={fill(1)} />{state.score}</>, "rounded-full border border-line px-3 py-1");
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line px-1 font-mono">
      {button(1, "Upvote", <ArrowBigUp size={18} fill={fill(1)} />, "p-1")}
      <span>{state.score}</span>
      {button(-1, "Downvote", <ArrowBigDown size={18} fill={fill(-1)} />, "p-1")}
    </span>
  );
}
