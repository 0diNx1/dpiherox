import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/profile/settings-form";

export default async function Settings() {
  const me = await requireRole(["member", "moderator", "admin"]);
  const db = await createClient();
  const { data, error } = await db.from("profiles")
    .select("id,username,bio,avatar_url,cover_url,country,social_links").eq("id", me.id).single();
  if (error) throw new Error("Could not load your profile.");
  return (
    <div className="mx-auto max-w-lg space-y-6 py-8">
      <h1 className="text-3xl font-bold">Settings</h1>
      <SettingsForm profile={data} />
      <Link href="/update-password" className="block underline">Change password</Link>
    </div>
  );
}
