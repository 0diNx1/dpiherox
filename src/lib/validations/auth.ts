import { z } from "zod";

export const email = z.string().trim().email("Enter a valid email address.");
export const password = z
  .string()
  .min(10, "Password needs at least 10 characters.")
  .max(72, "Password can be at most 72 characters.");
export const username = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_]{3,30}$/, "Username: 3 to 30 letters, numbers or underscores.");

/** Blocks open redirects: only paths on this site are allowed. */
export function safeNext(value: unknown) {
  try {
    const u = new URL(String(value || "/"), "http://local");
    const path = u.pathname + u.search;
    return u.origin === "http://local" && !path.startsWith("//") ? path : "/";
  } catch {
    return "/";
  }
}
