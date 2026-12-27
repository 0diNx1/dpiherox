import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { register } from "@/lib/actions/auth";

export default function Page() {
  return (
    <AuthForm title="Create your account" button="Create account" action={register} agree
      fields={["username", "email", "password"]}>
      <p><Link href="/login" className="underline">Already have an account? Log in</Link></p>
    </AuthForm>
  );
}
