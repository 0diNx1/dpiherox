"use client";
import { Flag } from "lucide-react";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { report } from "@/lib/actions/moderation";

export function ReportForm({ kind, target }: { kind: "post" | "comment"; target: string }) {
  const [state, submit, pending] = useActionState(report, {});
  useEffect(() => {
    if (state.message) toast(state.message);
  }, [state]);
  return (
    <details className="py-1 text-sm">
      <summary className="btn"><Flag size={14} />Report</summary>
      <form action={submit} className="flex flex-wrap gap-2 pt-2">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="target" value={target} />
        <input name="reason" required minLength={5} maxLength={500} aria-label="Reason" placeholder="Reason"
          className="rounded border border-line bg-surface px-2 py-1" />
        <button disabled={pending} className="btn">Send</button>
      </form>
    </details>
  );
}
