import { PostForm } from "@/components/post/post-form";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const viewer = await requireRole(["member", "moderator", "admin"]);
  const db = await createClient();
  const { data } = await db.from("categories").select("id,name").order("id");
  return <PostForm userId={viewer.id} categories={data ?? []} />;
}
