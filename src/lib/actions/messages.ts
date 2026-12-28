"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

const member = () => requireRole(["member", "moderator", "admin"]);
export type MessageState = { error?: string; body?: string; message?: string };

export async function sendMessage(_: MessageState, form: FormData): Promise<MessageState> {
  await member();
  const body = String(form.get("body") ?? "");
  const to = z.uuid().safeParse(form.get("to"));
  if (!to.success || !body.trim() || body.length > 2000) return { error: "Write 1 to 2000 characters.", body };
  const db = await createClient();
  const { error } = await db.rpc("send_message", { recipient: to.data, content: body });
  if (error) {
    return { body, error: error.message.includes("blocked") ? "You cannot message this member."
      : error.message.includes("rate limit") ? "Slow down: wait a minute." : "Could not send." };
  }
  revalidatePath("/", "layout");
  return {};
}

export async function toggleBlock(form: FormData) {
  const me = await member();
  const blocked_id = z.uuid().parse(form.get("target"));
  const db = await createClient();
  const removed = await db.from("blocks").delete().eq("user_id", me.id).eq("blocked_id", blocked_id).select();
  if (!removed.error && !removed.data.length) await db.from("blocks").insert({ user_id: me.id, blocked_id });
  revalidatePath("/", "layout");
}

export async function reportMessage(_: MessageState, form: FormData): Promise<MessageState> {
  await member();
  const db = await createClient();
  const { error } = await db.rpc("report_message", {
    message: Number(form.get("id")), reason: String(form.get("reason") ?? "").trim(),
  });
  return { message: error ? "Could not report (5 to 500 characters, once per message)." : "Reported to moderators." };
}

export async function closeMessageReport(form: FormData) {
  await requireRole(["moderator", "admin"]);
  const db = await createClient();
  const { error } = await db.rpc("close_message_report", { report: Number(form.get("id")) });
  if (error) throw new Error("Action failed.");
  revalidatePath("/admin");
}
