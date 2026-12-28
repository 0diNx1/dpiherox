"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

const member = () => requireRole(["member", "moderator", "admin"]);

/** Marks one notification read, then goes to what it is about. */
export async function openNotification(form: FormData) {
  const me = await member();
  const db = await createClient();
  // The destination comes from the stored row, never from the request.
  const { data } = await db.from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", Number(form.get("id"))).eq("user_id", me.id)
    .select("type,payload").maybeSingle();
  revalidatePath("/", "layout");
  const p = data?.payload as { post_id?: string; actor?: string } | undefined;
  if (data?.type === "message" && /^[A-Za-z0-9_]{3,30}$/.test(p?.actor ?? "")) redirect(`/messages/${p!.actor}`);
  if (p?.post_id && /^[0-9a-f-]{36}$/.test(p.post_id)) redirect(`/post/${p.post_id}`);
  redirect("/notifications");
}

export async function markAllRead() {
  const me = await member();
  const db = await createClient();
  await db.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", me.id).is("read_at", null);
  revalidatePath("/", "layout");
}
