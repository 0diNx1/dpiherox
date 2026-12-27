"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { email, password, username, safeNext } from "@/lib/validations/auth";

export type State = { error?: string; message?: string; values?: Record<string, string> };

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const text = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function register(_: State, form: FormData): Promise<State> {
  const values = { username: text(form, "username"), email: text(form, "email") };
  const input = z
    .object({ username, email, password })
    .safeParse({ ...values, password: text(form, "password") });
  if (!input.success) return { error: input.error.issues[0].message, values };

  if (form.get("agree") !== "on") return { error: "Please accept the forum rules.", values };

  const db = await createClient();
  const { data: taken } = await db
    .from("profiles").select("id").eq("username", input.data.username).maybeSingle();
  if (taken) return { error: "That username is taken.", values };

  const { error } = await db.auth.signUp({
    email: input.data.email,
    password: input.data.password,
    options: { data: { username: input.data.username }, emailRedirectTo: `${site}/auth/confirm` },
  });
  if (error) return { error: "Could not create the account. Try again in a few minutes.", values };
  return { message: "Check your email to confirm your account." };
}

export async function login(_: State, form: FormData): Promise<State> {
  const values = { email: text(form, "email") };
  const db = await createClient();
  const { error } = await db.auth.signInWithPassword({
    email: values.email.trim(),
    password: text(form, "password"),
  });
  if (error) return { error: "Login failed. Check your details and confirm your email.", values };
  revalidatePath("/", "layout");
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  const db = await createClient();
  await db.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestReset(_: State, form: FormData): Promise<State> {
  const input = email.safeParse(text(form, "email"));
  if (!input.success) return { error: input.error.issues[0].message };
  const db = await createClient();
  await db.auth.resetPasswordForEmail(input.data, {
    redirectTo: `${site}/auth/confirm?next=/update-password`,
  });
  // Same answer either way, so accounts cannot be enumerated here.
  return { message: "If that address has an account, a reset link is on its way." };
}

export async function updatePassword(_: State, form: FormData): Promise<State> {
  const input = password.safeParse(text(form, "password"));
  if (!input.success) return { error: input.error.issues[0].message };
  const db = await createClient();
  const { error } = await db.auth.updateUser({ password: input.data });
  if (error) return { error: "Could not update. Use a new password or request another link." };
  return { message: "Password updated." };
}
