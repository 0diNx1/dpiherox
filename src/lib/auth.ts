import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export type Role = "member" | "moderator" | "admin";

/** Current user, with role read from the database. null means guest. */
export async function getViewer() {
  await cookies(); // keeps every page that reads the viewer dynamic
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const db = await createClient();
  const { data } = await db.auth.getClaims();
  if (!data?.claims) return null;
  const { data: profile } = await db
    .from("profiles")
    .select("id,username,role,suspended_until,avatar_url")
    .eq("id", data.claims.sub)
    .single();
  return profile as { id: string; username: string; role: Role; suspended_until: string | null; avatar_url: string | null } | null;
}

export async function requireRole(roles: Role[]) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const suspended = viewer.suspended_until && new Date(viewer.suspended_until) > new Date();
  if (suspended || !roles.includes(viewer.role)) notFound();
  return viewer;
}
