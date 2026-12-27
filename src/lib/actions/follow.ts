"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

export async function toggleFollow(form: FormData) {
  const me = await requireRole(["member", "moderator", "admin"]);
  const target = z.uuid().parse(form.get("target"));
  const [table, column] = form.get("kind") === "user" ? ["user_follows", "followed_id"] : ["post_follows", "post_id"];
  const db = await createClient();
  const removed = await db.from(table).delete().eq("user_id", me.id).eq(column, target).select();
  if (!removed.error && !removed.data.length) {
    const { error } = await db.from(table).insert({ user_id: me.id, [column]: target });
    if (error) throw new Error("Could not follow.");
  }
  revalidatePath("/", "layout");
}

export async function setFlag(form: FormData) {
  await requireRole(["moderator", "admin"]);
  const db = await createClient();
  const { error } = await db.rpc("set_post_flag", {
    p: z.uuid().parse(form.get("target")),
    flag: String(form.get("flag")),
    value: form.get("value") === "true",
  });
  if (error) throw new Error("Action failed.");
  revalidatePath("/", "layout");
}

export async function setSolved(form: FormData) {
  await requireRole(["member", "moderator", "admin"]);
  const db = await createClient();
  const { error } = await db.rpc("set_solved", {
    p: z.uuid().parse(form.get("target")),
    value: form.get("value") === "true",
  });
  if (error) throw new Error("Action failed.");
  revalidatePath("/", "layout");
}
