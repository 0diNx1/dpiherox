"use client";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { saveComment } from "@/lib/actions/social";

export function CommentForm({ postId, parentId, commentId, initial }: {
  postId: string; parentId?: string; commentId?: string; initial?: string;
}) {
  const [state, submit, pending] = useActionState(saveComment, {});
  useEffect(() => {
    if (state.ok) toast.success(commentId ? "Comment updated" : "Reply posted");
  }, [state.ok, commentId]);
  return (
    <form action={submit} className="space-y-2">
      <input type="hidden" name="post_id" value={postId} />
      {parentId && <input type="hidden" name="parent_id" value={parentId} />}
      {commentId && <input type="hidden" name="comment_id" value={commentId} />}
      <textarea name="body" required rows={4} aria-label="Comment in Markdown" placeholder="Markdown supported"
        defaultValue={state.body ?? initial}
        className="w-full rounded border border-line bg-surface px-3 py-2 font-mono text-sm" />
      <button disabled={pending} className="rounded border border-line px-4 py-2 text-sm">
        {pending ? "Saving…" : "Save comment"}
      </button>
      <p aria-live="polite" className="text-red-500">{state.error}</p>
    </form>
  );
}
