import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/validations/auth";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const code = q.get("code");
  const token_hash = q.get("token_hash");
  const db = await createClient();

  const result = code
    ? await db.auth.exchangeCodeForSession(code)
    : token_hash
      ? await db.auth.verifyOtp({ token_hash, type: q.get("type") as EmailOtpType })
      : null;

  const path = result && !result.error ? safeNext(q.get("next")) : "/login?link=invalid";
  return NextResponse.redirect(new URL(path, request.url));
}
