import { CountryBadge } from "@/components/profile/country-badge";
import { RankBadge } from "@/components/profile/rank-badge";
import { Check, Pencil, Quote, Reply } from "lucide-react";
import { ConfirmDelete } from "@/components/confirm-delete";
import { Markdown } from "@/components/post/markdown";
import { VoteButtons } from "@/components/post/vote-buttons";
import { acceptAnswer, removeComment } from "@/lib/actions/social";
import { ReportForm } from "@/components/post/report-form";
import { CommentForm } from "./comment-form";

export type Comment = {
  id: string; parent_id: string | null; author_id: string; body: string; score: number;
  removed: boolean; created_at: string; author: { username: string; reputation: number; public_role: string; country: string | null };
};
type Ctx = {
  all: Comment[]; postId: string; postAuthor: string; accepted: string | null;
  viewer?: string; locked: boolean; staff: boolean; votes: Map<string, number>;
};

export function Thread({ parent, depth, ctx }: { parent: string | null; depth: number; ctx: Ctx }) {
  return ctx.all.filter((c) => c.parent_id === parent).map((c) => {
    const own = ctx.viewer === c.author_id;
    return (
      <div key={c.id} className={depth > 0 && depth < 5 ? "ml-2 border-l border-line pl-3 sm:ml-4" : ""}>
        <div className="py-3">
          <p className="text-sm text-muted">
            {c.removed ? "removed" : <>{c.author.username} <RankBadge reputation={c.author.reputation} role={c.author.public_role} /> <CountryBadge code={c.author.country} /></>} on {c.created_at.slice(0, 10)}
            {ctx.accepted === c.id && <strong className="ml-2 text-neon">Accepted answer</strong>}
          </p>
          <Markdown text={c.body} />
          {ctx.viewer && !c.removed && (
            <div className="flex flex-wrap items-start gap-4 text-sm">
              <VoteButtons kind="comment" target={c.id} score={c.score} mine={ctx.votes.get(c.id)} disabled={own} />
              {(!ctx.locked || ctx.staff) && <>
              <details className="py-1"><summary className="btn"><Quote size={14} />Quote</summary>
                <CommentForm postId={ctx.postId} parentId={c.id}
                  initial={`> **${c.author.username}** wrote:\n${c.body.slice(0, 600).replace(/^/gm, "> ")}\n\n`} />
              </details>
              <details className="py-1"><summary className="btn"><Reply size={14} />Reply</summary>
                <CommentForm postId={ctx.postId} parentId={c.id} />
              </details>
              </>}
              {!own && <ReportForm kind="comment" target={c.id} />}
              {own && (
                <>
                  <details className="py-1"><summary className="btn"><Pencil size={14} />Edit</summary>
                    <CommentForm postId={ctx.postId} commentId={c.id} initial={c.body} />
                  </details>
                  <ConfirmDelete action={removeComment} name="target" id={c.id} what="comment" done="Comment deleted" />
                </>
              )}
              {ctx.viewer === ctx.postAuthor && !own && ctx.accepted !== c.id && (
                <form action={acceptAnswer} className="py-1">
                  <input type="hidden" name="post" value={ctx.postId} />
                  <input type="hidden" name="target" value={c.id} />
                  <button className="btn"><Check size={14} />Accept answer</button>
                </form>
              )}
            </div>
          )}
        </div>
        <Thread parent={c.id} depth={depth + 1} ctx={ctx} />
      </div>
    );
  });
}
