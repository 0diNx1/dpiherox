import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { toggleBlock } from "@/lib/actions/messages";
import { Composer, ReportMessage } from "@/components/social/message-forms";
import { ago } from "@/lib/format";

export default async function Chat({ params }: { params: Promise<{ username: string }> }) {
  const me = await requireRole(["member", "moderator", "admin"]);
  const { username } = await params;
  if (!/^[A-Za-z0-9_]{3,30}$/.test(username)) notFound();
  const db = await createClient();
  const { data: other } = await db.from("profiles").select("id,username").eq("username", username).maybeSingle();
  if (!other) notFound();
  if (other.id === me.id) redirect("/messages");
  const [list, block] = await Promise.all([
    db.from("messages").select("id,body,sender_id,created_at")
      .or(`and(sender_id.eq.${me.id},recipient_id.eq.${other.id}),and(sender_id.eq.${other.id},recipient_id.eq.${me.id})`)
      .order("id", { ascending: false }).limit(100),
    db.from("blocks").select("blocked_id").eq("user_id", me.id).eq("blocked_id", other.id).maybeSingle(),
  ]);
  if (list.error) throw new Error("Could not load messages.");
  const messages = [...list.data].reverse();
  return (
    <div className="space-y-4 rounded-lg bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <h1 className="text-lg font-semibold"><Link href="/messages" className="text-muted">Messages</Link> / <Link href={`/profile/${other.username}`}>{other.username}</Link></h1>
        <form action={toggleBlock}>
          <input type="hidden" name="target" value={other.id} />
          <button className="btn btn-danger">{block.data ? "Unblock" : "Block"}</button>
        </form>
      </div>
      <ul className="space-y-3">
        {messages.map((m) => (
          <li key={m.id} className={m.sender_id === me.id ? "ml-auto w-fit max-w-[85%] text-right" : "w-fit max-w-[85%]"}>
            <p className={`whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-left text-sm ${m.sender_id === me.id ? "bg-neon text-bg" : "bg-raised"}`}>{m.body}</p>
            <p className="text-xs text-muted">{ago(m.created_at)}</p>
            {m.sender_id !== me.id && <ReportMessage id={m.id} />}
          </li>
        ))}
      </ul>
      {block.data ? <p className="text-muted">You blocked this member.</p>
        : <Composer to={other.id} latest={messages.at(-1)?.id ?? 0} />}
    </div>
  );
}
