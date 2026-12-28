import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { markRead } from "@/lib/actions/moderation";

const verbs: Record<string, string> = {
  comment: "commented on your post", reply: "replied to you", upvote: "upvoted you", mention: "mentioned you", message: "sent you a message",
  follow_post: "published a new post", follow_reply: "replied in a discussion you follow",
};

export default async function Notifications() {
  const me = await requireRole(["member", "moderator", "admin"]);
  const db = await createClient();
  const { data, error } = await db.from("notifications").select("id,type,payload,read_at,created_at")
    .eq("user_id", me.id).order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error("Could not load notifications.");
  return (
    <div className="mx-auto max-w-2xl py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <form action={markRead}><button className="underline">Mark all read</button></form>
      </div>
      <ul className="mt-4 divide-y divide-line">
        {data.map((n) => (
          <li key={n.id} className={`py-3 ${n.read_at ? "text-muted" : "font-medium"}`}>
            {n.type === "announcement"
              ? <p><strong className="text-neon">DPIHEROX</strong>: {n.payload.text}</p>
              : <Link href={n.type === "message" ? `/messages/${n.payload.actor}` : `/post/${n.payload.post_id}`}>{n.payload.actor} {verbs[n.type]}</Link>}
            <p className="text-sm text-muted">{n.created_at.slice(0, 10)}{n.read_at ? "" : " (new)"}</p>
          </li>
        ))}
      </ul>
      {!data.length && <p className="py-4 text-muted">No notifications yet.</p>}
    </div>
  );
}
