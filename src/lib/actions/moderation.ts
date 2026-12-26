"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

export async function moderate(form: FormData) {
  await requireRole(["moderator", "admin"]);
  const db = await createClient();
  const { error } = await db.rpc("moderate", {
    op: String(form.get("op")),
    target: String(form.get("target") ?? ""),
    arg: String(form.get("arg") ?? "").trim().slice(0, 500),
  });
  if (error) redirect("/admin?failed=1");
  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function report(_: { message?: string }, form: FormData): Promise<{ message?: string }> {
  const me = await requireRole(["member", "moderator", "admin"]);
  const input = z.object({
    kind: z.enum(["post", "comment"]),
    target: z.uuid(),
    reason: z.string().trim().min(5).max(500),
  }).safeParse(Object.fromEntries(form));
  if (!input.success) return { message: "Give a reason of 5 to 500 characters." };
  const { kind, target, reason } = input.data;
  const db = await createClient();
  const { error } = await db.from("reports").insert({ reporter_id: me.id, [`${kind}_id`]: target, reason });
  if (error) return { message: error.code === "23505" ? "You already reported this." : "Could not send the report." };
  return { message: "Report sent to moderators." };
}

export async function markRead() {
  const me = await requireRole(["member", "moderator", "admin"]);
  const db = await createClient();
  await db.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", me.id).is("read_at", null);
  revalidatePath("/notifications");
}
