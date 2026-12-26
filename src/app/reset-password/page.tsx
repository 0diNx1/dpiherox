import { AuthForm } from "@/components/auth-form";
import { requestReset } from "@/lib/actions/auth";

export default function Page() {
  return <AuthForm title="Reset password" button="Send reset link" action={requestReset} fields={["email"]} />;
}
