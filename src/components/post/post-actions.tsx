"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Link2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { addView, deletePost } from "@/lib/actions/posts";
import { ConfirmDelete } from "@/components/confirm-delete";
import { ReportForm } from "./report-form";

export function PostActions({ id, owner }: { id: string; owner: boolean }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(`v:${id}`)) return;
      sessionStorage.setItem(`v:${id}`, "1");
    } catch {}
    addView(id);
  }, [id]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="btn" onClick={() => navigator.clipboard.writeText(location.href).then(
        () => { setCopied(true); toast.success("Link copied"); },
        () => toast.error("Could not copy the link"),
      )}>
        {copied ? <Check size={15} /> : <Link2 size={15} />}{copied ? "Copied" : "Share"}
      </button>
      {owner && <Link href={`/post/${id}/edit`} className="btn"><Pencil size={15} />Edit</Link>}
      {owner && <ConfirmDelete action={deletePost} name="id" id={id} what="post and all its replies" />}
      {!owner && <ReportForm kind="post" target={id} />}
    </div>
  );
}
