"use client";
import { useEffect, useState } from "react";
import { ReportForm } from "./report-form";
import { toast } from "sonner";
import { addView, deletePost } from "@/lib/actions/posts";

export function PostActions({ id, owner }: { id: string; owner: boolean }) {
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(`v:${id}`)) return;
      sessionStorage.setItem(`v:${id}`, "1");
    } catch {}
    addView(id);
  }, [id]);

  return (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <button className="underline"
        onClick={() => navigator.clipboard.writeText(location.href).then(
          () => { setCopied(true); toast.success("Link copied"); },
          () => toast.error("Could not copy the link"),
        )}>
        {copied ? "Link copied" : "Copy link"}
      </button>
      {!owner && <ReportForm kind="post" target={id} />}
      {owner && <a href={`/post/${id}/edit`} className="underline">Edit</a>}
      {owner && !confirm && <button onClick={() => setConfirm(true)} className="text-red-500">Delete</button>}
      {confirm && (
        <form action={deletePost} className="flex gap-3">
          <input type="hidden" name="id" value={id} />
          <button className="text-red-500">Confirm delete</button>
          <button type="button" onClick={() => setConfirm(false)}>Cancel</button>
        </form>
      )}
    </div>
  );
}
