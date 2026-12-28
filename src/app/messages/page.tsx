import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/profile/avatar";
import { ago } from "@/lib/format";

export default async function Inbox() {
  const me = await requireRole(["member", "moderator", "admin"]);
  const db = await createClient();
  const { data, error } = await db.from("messages")
    .select("id,body,read_at,created_at,sender_id,recipient_id,sender:profiles!messages_sender_id_fkey(username,avatar_url),recipient:profiles!messages_recipient_id_fkey(username,avatar_url)")
    .order("created_at", { ascending: false }).limit(300);
  if (error) throw new Error("Could not load messages.");
  const chats = new Map<string, any>();
  for (const m of data as any[]) {
    const other = m.sender_id === me.id ? m.recipient : m.sender;
    const chat = chats.get(other.username) ?? { other, last: m, unread: 0 };
    if (m.recipient_id === me.id && !m.read_at) chat.unread++;
    chats.set(other.username, chat);
  }
  return (
    <div className="rounded-lg bg-surface p-4">
      <h1 className="mb-3 text-2xl font-bold">Messages</h1>
      <ul className="divide-y divide-line">
        {[...chats.values()].map(({ other, last, unread }) => (
          <li key={other.username}>
            <Link href={`/messages/${other.username}`} className="flex items-center gap-3 py-3 hover:text-neon">
              <Avatar url={other.avatar_url} name={other.username} />
              <span className="min-w-0 flex-1"><strong>{other.username}</strong>
                <span className="block truncate text-sm text-muted">{last.body}</span></span>
              <span className="text-xs text-muted">{ago(last.created_at)}</span>
              {unread > 0 && <span className="rounded-full bg-neon px-2 text-xs text-bg">{unread}</span>}
            </Link>
          </li>
        ))}
      </ul>
      {!chats.size && <p className="py-4 text-muted">No messages yet. Open a member’s profile and choose Message.</p>}
    </div>
  );
}
