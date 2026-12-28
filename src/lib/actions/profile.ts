"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { username } from "@/lib/validations/auth";
import { isAvatar, isHttps } from "@/lib/links";

const link = z.string().trim().max(200).refine((v) => !v || isHttps(v), "Links must start with https://");
const schema = z.object({
  username,
  bio: z.string().trim().max(500, "Bio can be at most 500 characters."),
  country: z.string().regex(/^([A-Z]{2})?$/, "Pick a country from the list."),
  cover_url: z.string().refine((v) => !v || isAvatar(v), "Upload the cover here."),
  website: link, github: link, x: link,
  avatar_url: z.string().refine((v) => !v || isAvatar(v), "Upload the avatar here."),
});

export async function saveProfile(
  _: { error?: string; message?: string },
  form: FormData,
): Promise<{ error?: string; message?: string }> {
  const me = await requireRole(["member", "moderator", "admin"]);
  const input = schema.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0].message };
  const { website, github, x, avatar_url, ...rest } = input.data;
  const db = await createClient();
  const { error } = await db.from("profiles")
    .update({ ...rest, avatar_url: avatar_url || null, cover_url: rest.cover_url || null, country: rest.country || null, social_links: { website, github, x } })
    .eq("id", me.id).select("id").single();
  if (error) return { error: error.code === "23505" ? "That username is taken." : "Could not save." };
  revalidatePath("/", "layout");
  return { message: "Profile saved." };
}
