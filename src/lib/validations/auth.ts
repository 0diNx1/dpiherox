import { z } from "zod";
import { PASSWORD_RULES } from "./password-rules";

export const email = z.string().trim().email("Enter a valid email address.");
export const password = z
  .string()
  .max(72, "Password can be at most 72 characters.")
  .superRefine((value, ctx) => {
    const missing = PASSWORD_RULES.find(([, test]) => !test(value));
    if (missing) ctx.addIssue({ code: "custom", message: `Password needs: ${missing[0].toLowerCase()}.` });
  });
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
