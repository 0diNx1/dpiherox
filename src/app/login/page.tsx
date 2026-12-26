import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { login } from "@/lib/actions/auth";

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; link?: string }> }) {
  const q = await searchParams;
  return (
    <AuthForm title="Log in" button="Log in" action={login} fields={["email", "password"]} next={q.next}
      notice={q.link ? "That link is invalid or expired. If you were confirming your email, try logging in." : undefined}>
      <p><Link href="/reset-password" className="underline">Forgot password?</Link></p>
      <p><Link href="/register" className="underline">Create an account</Link></p>
    </AuthForm>
  );
}
