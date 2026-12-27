"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

const schema = z.object({
  title: z.string().trim().min(5, "Title needs at least 5 characters.").max(150),
  body: z.string().trim().min(1, "Write something first.").max(30000),
  category_id: z.coerce.number().int().positive("Pick a category."),
  tags: z
    .string()
    .transform((s) => [...new Set(s.toLowerCase().split(",").map((t) => t.trim()).filter(Boolean))])
    .pipe(z.array(z.string().regex(/^[a-z0-9-]{2,30}$/, "Tags: letters, numbers and hyphens.")).max(5, "Use at most 5 tags.")),
});

export async function savePost(_: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const viewer = await requireRole(["member", "moderator", "admin"]);
  const input = schema.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const { tags, ...post } = input.data;
  const db = await createClient();
  const id = String(form.get("id") ?? "");

  const { data, error } = id
    ? await db.from("posts").update(post).eq("id", id).eq("author_id", viewer.id).select("id").single()
    : await db.from("posts").insert({ ...post, author_id: viewer.id }).select("id").single();
  if (error || !data) {
    return { error: error?.message.includes("rate limit") ? "Slow down: wait a minute and retry." : "Could not save the post." };
  }

  let tagError = (await db.from("post_tags").delete().eq("post_id", data.id)).error;
  if (!tagError && tags.length) {
    await db.from("tags").upsert(tags.map((name) => ({ name })), { onConflict: "name", ignoreDuplicates: true });
    const found = await db.from("tags").select("id").in("name", tags);
    tagError = found.error ?? (await db.from("post_tags").insert(found.data!.map((t) => ({ post_id: data.id, tag_id: t.id })))).error;
  }
  // The post is saved even if tagging fails; the post page says so.
  redirect(`/post/${data.id}?toast=${id ? "updated" : "published"}${tagError ? "&tags=failed" : ""}`);
}

export async function deletePost(form: FormData) {
  const viewer = await requireRole(["member", "moderator", "admin"]);
  const db = await createClient();
  const { error } = await db.from("posts").delete().eq("id", String(form.get("id"))).eq("author_id", viewer.id);
  if (error) throw new Error("Could not delete the post.");
  redirect("/forum?toast=deleted");
}

export async function addView(id: string) {
  if (!z.uuid().safeParse(id).success) return;
  const db = await createClient();
  await db.rpc("increment_view", { p: id });
}
