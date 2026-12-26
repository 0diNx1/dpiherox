import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PostLinks } from "@/components/post/post-links";

export default async function Bookmarks() {
  const me = await requireRole(["member", "moderator", "admin"]);
  const db = await createClient();
  const { data, error } = await db.from("bookmarks").select("post:posts(id,title)")
    .eq("user_id", me.id).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Could not load bookmarks.");
  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className="mb-4 text-3xl font-bold">Bookmarks</h1>
      <PostLinks posts={(data as any[]).map((b) => b.post).filter(Boolean)} empty="Nothing saved yet." />
    </div>
  );
}
