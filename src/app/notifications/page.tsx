import Link from "next/link";
import { AtSign, Bell, CheckCheck, ChevronRight, FileText, Heart, Mail, Megaphone, MessageSquare, Reply } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { markAllRead, openNotification } from "@/lib/actions/notifications";
import { Avatar } from "@/components/profile/avatar";
import { ago } from "@/lib/format";

const kinds: Record<string, { text: string; Icon: typeof Bell }> = {
  comment: { text: "commented on your post", Icon: MessageSquare },
  reply: { text: "replied to you", Icon: Reply },
  upvote: { text: "liked your content", Icon: Heart },
  mention: { text: "mentioned you", Icon: AtSign },
  follow_post: { text: "published a new post", Icon: FileText },
  follow_reply: { text: "replied in a discussion you follow", Icon: MessageSquare },
  message: { text: "sent you a message", Icon: Mail },
  announcement: { text: "posted an announcement", Icon: Megaphone },
};

export default async function Notifications({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const me = await requireRole(["member", "moderator", "admin"]);
  const unreadOnly = (await searchParams).show === "unread";
  const db = await createClient();
  let query = db.from("notifications").select("id,type,payload,read_at,created_at").eq("user_id", me.id);
  if (unreadOnly) query = query.is("read_at", null);
  const { data, error } = await query.order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error("Could not load notifications.");

  const names = [...new Set(data.map((n) => n.payload.actor).filter(Boolean))];
  const people = names.length ? (await db.from("profiles").select("username,avatar_url").in("username", names)).data ?? [] : [];
  const avatars = new Map(people.map((p) => [p.username, p.avatar_url]));

  const today = Date.now() - 864e5;
  const groups = [
    ["Last 24 hours", data.filter((n) => +new Date(n.created_at) > today)],
    ["Earlier", data.filter((n) => +new Date(n.created_at) <= today)],
  ] as const;

  return (
    <div className="space-y-4 rounded-lg bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <form action={markAllRead}><button className="btn"><CheckCheck size={15} />Mark all read</button></form>
      </div>
      <nav className="flex gap-2">
        <Link href="/notifications" className={`btn ${unreadOnly ? "" : "btn-on"}`}>All</Link>
        <Link href="/notifications?show=unread" className={`btn ${unreadOnly ? "btn-on" : ""}`}>Unread</Link>
      </nav>

      {groups.map(([title, items]) => items.length > 0 && (
        <section key={title}>
          <h2 className="mb-2 text-xs font-semibold uppercase text-muted">{title}</h2>
          <ul className="space-y-2">
            {items.map((n) => {
              const { text, Icon } = kinds[n.type] ?? { text: "sent an update", Icon: Bell };
              const official = n.type === "announcement";
              const actor: string = official ? "DPIHEROX" : n.payload.actor;
              return (
                <li key={n.id}>
                  <form action={openNotification}>
                    <input type="hidden" name="id" value={n.id} />
                    <button className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:border-neon ${n.read_at ? "border-transparent bg-raised/50" : "border-line border-l-4 border-l-neon bg-raised"}`}>
                      <span className="relative shrink-0">
                        <Avatar url={avatars.get(actor) ?? null} name={actor} size={44} />
                        <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border border-line bg-surface text-neon"><Icon size={11} /></span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block break-words text-sm ${n.read_at ? "text-muted" : ""}`}><strong>{actor}</strong> {text}</span>
                        {official && <span className="block break-words text-sm">{n.payload.text}</span>}
                        <span className="block text-xs text-muted">{ago(n.created_at)}</span>
                      </span>
                      {!n.read_at && <span aria-label="Unread" className="h-2.5 w-2.5 shrink-0 rounded-full bg-neon" />}
                      <ChevronRight size={16} className="shrink-0 text-muted" />
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {!data.length && (
        <div className="py-10 text-center text-muted">
          <Bell size={32} className="mx-auto mb-2 text-neon" />
          {unreadOnly ? "You are all caught up." : "No notifications yet."}
        </div>
      )}
    </div>
  );
}
