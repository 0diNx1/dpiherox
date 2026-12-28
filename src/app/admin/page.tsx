import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { closeMessageReport } from "@/lib/actions/messages";
import { moderate } from "@/lib/actions/moderation";

const input = "rounded border border-line bg-surface px-2 py-1";

function Act({ op, target, label, arg, children }: {
  op: string; target?: string | number; label: string; arg?: string; children?: React.ReactNode;
}) {
  return (
    <form action={moderate} className="inline-flex flex-wrap items-center gap-2">
      <input type="hidden" name="op" value={op} />
      <input type="hidden" name="target" value={target ?? ""} />
      {arg !== undefined && <input type="hidden" name="arg" value={arg} />}
      {children}
      <button className="underline">{label}</button>
    </form>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="space-y-2"><h2 className="border-b border-line text-xl font-semibold">{title}</h2>{children}</section>;
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ user?: string; failed?: string }> }) {
  const me = await requireRole(["moderator", "admin"]);
  const admin = me.role === "admin";
  const q = await searchParams;
  const name = String(q.user ?? "").replace(/[^A-Za-z0-9_]/g, "");
  const db = await createClient();
  const count = (t: string) => db.from(t).select("*", { count: "exact", head: true });

  const [users, posts, comments, reports, people, recent, categories, logs] = await Promise.all([
    count("profiles"), count("posts"), count("comments"),
    db.from("reports").select("id,reason,post_id,comment_id,comment:comments(post_id,body)")
      .eq("status", "open").order("created_at").limit(20),
    db.from("profiles").select("id,username,role,suspended_until")
      .ilike("username", `%${name.replace(/_/g, "\\_")}%`).order("created_at", { ascending: false }).limit(10),
    db.from("posts").select("id,title,deleted_at").order("created_at", { ascending: false }).limit(10),
    db.from("categories").select("id,name").order("id"),
    db.from("moderation_logs").select("id,action,target_id,created_at,moderator:profiles(username)")
      .order("id", { ascending: false }).limit(20),
  ]);
  if (reports.error || people.error || recent.error || logs.error) throw new Error("Could not load the dashboard.");

  return (
    <div className="space-y-8 py-8 text-sm">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      {q.failed && <p className="text-danger">Action failed or is not permitted.</p>}
      <p className="font-mono text-cyan">{users.count} users, {posts.count} posts, {comments.count} comments</p>

      <Block title="Open reports">
        {(reports.data as any[]).map((r) => (
          <div key={r.id} className="flex flex-wrap gap-3 py-2">
            <Link href={`/post/${r.post_id ?? r.comment?.post_id}`} className="text-cyan underline">View</Link>
            <span className="break-words">{r.reason}</span>
            {r.comment && <q className="break-words text-muted">{r.comment.body.slice(0, 120)}</q>}
            {r.post_id ? <Act op="hide_post" target={r.post_id} label="Hide post" />
              : <Act op="remove_comment" target={r.comment_id} label="Remove comment" />}
            <Act op="resolve" target={r.id} label="Resolve" />
            <Act op="dismiss" target={r.id} label="Dismiss" />
          </div>
        ))}
        {!reports.data.length && <p className="text-muted">No open reports.</p>}
      </Block>

      <Block title="Reported messages">
        {(await db.from("message_reports").select("id,body,reason,sender:profiles!message_reports_sender_id_fkey(username)")
          .eq("status", "open").order("id").limit(20)).data?.map((r: any) => (
          <div key={r.id} className="flex flex-wrap gap-3 py-1">
            <strong>{r.sender.username}</strong><q className="break-words">{r.body}</q><span className="text-muted">{r.reason}</span>
            <form action={closeMessageReport}><input type="hidden" name="id" value={r.id} /><button className="underline">Resolve</button></form>
          </div>
        ))}
      </Block>

      <Block title="Users">
        <form className="flex gap-2"><input name="user" defaultValue={name} placeholder="Username" aria-label="Find user" className={input} /><button>Find</button></form>
        {people.data.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center gap-3 py-1">
            <strong>{u.username}</strong><span className="text-muted">{u.role}
              {u.suspended_until && new Date(u.suspended_until) > new Date() && ", suspended"}</span>
            <Act op="suspend" target={u.id} label="Suspend">
              <select name="arg" aria-label="Duration" className={input}>
                <option value="1">1 day</option><option value="7">7 days</option>
                <option value="36500">Ban</option><option value="0">Lift suspension</option>
              </select>
            </Act>
            {admin && (
              <Act op="role" target={u.id} label="Set role">
                <select name="arg" aria-label="Role" defaultValue={u.role} className={input}>
                  <option>member</option><option>moderator</option><option>admin</option>
                </select>
              </Act>
            )}
          </div>
        ))}
      </Block>

      <Block title="Recent posts">
        {recent.data.map((p) => (
          <div key={p.id} className="flex flex-wrap gap-3 py-1">
            <span className="break-words">{p.title}</span>
            <Act op={p.deleted_at ? "restore_post" : "hide_post"} target={p.id} label={p.deleted_at ? "Restore" : "Hide"} />
          </div>
        ))}
      </Block>

      {admin && (
        <Block title="Categories">
          {categories.data?.map((c) => (
            <div key={c.id} className="flex flex-wrap gap-3 py-1">
              <Act op="category_rename" target={c.id} label="Rename">
                <input name="arg" required defaultValue={c.name} aria-label="Name" className={input} />
              </Act>
              <Act op="category_delete" target={c.id} label="Delete if empty" />
            </div>
          ))}
          <Act op="category_add" label="Add category"><input name="arg" required aria-label="New category" className={input} /></Act>
        </Block>
      )}

      <Block title="Announcement">
        <Act op="announce" label="Send to all members">
          <input name="arg" required maxLength={500} aria-label="Announcement" className={input} />
        </Act>
      </Block>

      <Block title="Audit log">
        {(logs.data as any[]).map((l) => (
          <p key={l.id} className="break-all font-mono text-muted">
            {l.created_at.slice(0, 16)} {l.moderator?.username} {l.action} {l.target_id}
          </p>
        ))}
      </Block>
    </div>
  );
}
