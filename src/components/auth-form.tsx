"use client";
import { useActionState } from "react";
import type { State } from "@/lib/actions/auth";

type Props = {
  title: string;
  button: string;
  action: (state: State, form: FormData) => Promise<State>;
  fields: ("username" | "email" | "password")[];
  next?: string;
  notice?: string;
  children?: React.ReactNode;
};

const auto = { username: "username", email: "email", password: "current-password" };

export function AuthForm({ title, button, action, fields, next, notice, children }: Props) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <div className="mx-auto max-w-sm py-14">
      <h1 className="mb-6 text-3xl font-bold">{title}</h1>
      {notice && <p className="mb-4 text-red-500">{notice}</p>}
      <form action={submit} className="space-y-4">
        {next && <input type="hidden" name="next" value={next} />}
        {fields.map((f) => (
          <label key={f} className="block text-sm capitalize">
            {f}
            <input name={f} required type={f === "username" ? "text" : f}
              autoComplete={f === "password" && button !== "Log in" ? "new-password" : auto[f]}
              defaultValue={state.values?.[f]}
              className="mt-1 w-full rounded border border-line bg-surface px-3 py-2 text-base" />
          </label>
        ))}
        <button disabled={pending} className="w-full rounded bg-neon py-3 font-semibold text-bg disabled:opacity-60">
          {pending ? "Please wait…" : button}
        </button>
        <p aria-live="polite" className={state.error ? "text-red-500" : "text-neon"}>
          {state.error ?? state.message}
        </p>
      </form>
      <div className="mt-4 space-y-2 text-sm text-muted">{children}</div>
    </div>
  );
}
