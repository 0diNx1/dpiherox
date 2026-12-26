"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

export type CommentState = { error?: string; body?: string };

const id = z.uuid();
const member = () => requireRole(["member", "moderator", "admin"]);
const refresh = () => revalidatePath("/post/[id]", "page");
const must = ({ error }: { error: unknown }) => { if (error) throw new Error("Action failed."); };

export async function vote(form: FormData) {
  const me = await member();
  const column = form.get("kind") === "comment" ? "comment_id" : "post_id";
  const target = id.parse(form.get("target"));
  const value = form.get("value") === "1" ? 1 : -1;
  const db = await createClient();
  const { data: old } = await db.from("votes").select("id,value").eq("user_id", me.id).eq(column, target).maybeSingle();
  if (!old) must(await db.from("votes").insert({ user_id: me.id, [column]: target, value }));
  else if (old.value === value) must(await db.from("votes").delete().eq("id", old.id));
  else must(await db.from("votes").update({ value }).eq("id", old.id));
  refresh();
}

export async function toggleBookmark(form: FormData) {
  const me = await member();
  const post_id = id.parse(form.get("target"));
  const db = await createClient();
  const removed = await db.from("bookmarks").delete().eq("user_id", me.id).eq("post_id", post_id).select("post_id");
  must(removed);
  if (!removed.data?.length) must(await db.from("bookmarks").insert({ user_id: me.id, post_id }));
  refresh();
}

export async function saveComment(_: CommentState, form: FormData): Promise<CommentState> {
  const me = await member();
  const body = String(form.get("body") ?? "");
  const input = z.object({
    post_id: id, parent_id: id.optional(), comment_id: id.optional(),
    body: z.string().trim().min(1, "Write something first.").max(10000, "Comment is too long."),
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message, body };
  const { comment_id, ...row } = input.data;
  const db = await createClient();
  const { error } = comment_id
    ? await db.from("comments").update({ body: row.body }).eq("id", comment_id).eq("author_id", me.id).select("id").single()
    : await db.from("comments").insert({ ...row, author_id: me.id });
  if (error) return { error: error.message.includes("rate limit") ? "Slow down: wait a minute." : "Could not save.", body };
  refresh();
  return {};
}

export async function removeComment(form: FormData) {
  await member();
  const db = await createClient();
  must(await db.rpc("delete_comment", { p: id.parse(form.get("target")) }));
  refresh();
}

export async function acceptAnswer(form: FormData) {
  await member();
  const db = await createClient();
  must(await db.rpc("accept_answer", { p_post: id.parse(form.get("post")), p_comment: id.parse(form.get("target")) }));
  refresh();
}
