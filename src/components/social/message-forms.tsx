"use client";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Flag, Send } from "lucide-react";
import { reportMessage, sendMessage } from "@/lib/actions/messages";
import { createClient } from "@/lib/supabase/client";

export function Composer({ to, latest }: { to: string; latest: number }) {
  const [state, submit, pending] = useActionState(sendMessage, {});
  const [body, setBody] = useState("");
  const router = useRouter();
  useEffect(() => { if (!state.error) setBody(""); }, [state]);
  useEffect(() => {
    createClient().rpc("read_messages", { other: to }).then(() => {});
  }, [to, latest]);
  useEffect(() => {
    const timer = setInterval(() => !document.hidden && router.refresh(), 10000);
    return () => clearInterval(timer);
  }, [router]);
  return (
    <form action={submit} className="space-y-2">
      <input type="hidden" name="to" value={to} />
      <textarea name="body" required maxLength={2000} rows={3} aria-label="Message" placeholder="Write a message"
        value={body} onChange={(e) => setBody(e.target.value)} className="w-full rounded border border-line bg-raised px-3 py-2 text-sm" />
      <button disabled={pending} className="btn btn-primary"><Send size={15} />{pending ? "Sending…" : "Send"}</button>
      <p aria-live="polite" className="text-sm text-danger">{state.error}</p>
    </form>
  );
}

export function ReportMessage({ id }: { id: number }) {
  const [state, submit] = useActionState(reportMessage, {});
  return (
    <details className="text-xs">
      <summary className="inline-flex cursor-pointer items-center gap-1 text-muted"><Flag size={12} />Report</summary>
      <form action={submit} className="flex flex-wrap items-center gap-2 pt-1">
        <input type="hidden" name="id" value={id} />
        <input name="reason" required minLength={5} maxLength={500} aria-label="Reason" placeholder="Reason" className="rounded border border-line bg-surface px-2 py-1" />
        <button className="btn">Send report</button>
        <span aria-live="polite">{state.message}</span>
      </form>
    </details>
  );
}
