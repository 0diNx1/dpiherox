import { AuthForm } from "@/components/auth-form";
import { updatePassword } from "@/lib/actions/auth";

export default function Page() {
  return <AuthForm title="Choose a new password" button="Save password" action={updatePassword} fields={["password"]} />;
}
