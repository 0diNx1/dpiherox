import { notFound } from "next/navigation";
import { PostForm } from "@/components/post/post-form";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireRole(["member", "moderator", "admin"]);
  const db = await createClient();
  const { data: post } = await db.from("posts")
    .select("id,title,body,category_id,post_tags(tags(name))")
    .eq("id", (await params).id).eq("author_id", viewer.id).is("deleted_at", null).maybeSingle();
  if (!post) notFound();
  const { data: categories } = await db.from("categories").select("id,name").order("id");
  const tags = (post as any).post_tags.map((t: any) => t.tags.name).join(", ");
  return <PostForm userId={viewer.id} categories={categories ?? []} post={{ ...post, tags }} />;
}
