"use client";
import { useActionState, useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { PASSWORD_RULES } from "@/lib/validations/password-rules";
import type { State } from "@/lib/actions/auth";

type Props = {
  title: string;
  button: string;
  action: (state: State, form: FormData) => Promise<State>;
  fields: ("username" | "email" | "password")[];
  next?: string;
  notice?: string;
  agree?: boolean;
  children?: React.ReactNode;
};

const auto = { username: "username", email: "email", password: "current-password" };

export function AuthForm({ title, button, action, fields, next, notice, agree, children }: Props) {
  const [state, submit, pending] = useActionState(action, {});
  const [show, setShow] = useState(false);
  const [secret, setSecret] = useState("");
  const passwordId = useId();
  const creating = button !== "Log in"; // register and new-password forms
  const box = "w-full rounded border border-line bg-surface px-3 py-2 text-base";
  return (
    <div className="mx-auto max-w-sm py-14">
      <h1 className="mb-6 text-3xl font-bold">{title}</h1>
      {notice && <p className="mb-4 text-red-500">{notice}</p>}
      <form action={submit} className="space-y-4">
        {next && <input type="hidden" name="next" value={next} />}
        {fields.map((f) => f !== "password" ? (
          <label key={f} className="block text-sm capitalize">
            {f}
            <input name={f} required type={f === "email" ? "email" : "text"} autoComplete={auto[f]}
              defaultValue={state.values?.[f]} className={`mt-1 ${box}`} />
          </label>
        ) : (
          <div key={f} className="text-sm">
            <label htmlFor={passwordId}>Password</label>
            <div className="relative mt-1">
              <input id={passwordId} name={f} required type={show ? "text" : "password"} maxLength={72}
                autoComplete={creating ? "new-password" : "current-password"} autoCapitalize="none" spellCheck={false}
                value={secret} onChange={(e) => setSecret(e.target.value)} className={`${box} pr-11`} />
              <button type="button" onClick={() => setShow(!show)} aria-pressed={show}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 px-3 text-muted hover:text-neon">
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {creating && (
              <ul className="mt-2 space-y-1" aria-live="polite">
                {PASSWORD_RULES.map(([label, test]) => (
                  <li key={label} className={test(secret) ? "text-neon" : "text-muted"}>
                    {test(secret) ? "✓" : "○"} {label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        {agree && (
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="agree" required className="mt-1" />
            <span>I agree to the <a href="/rules" target="_blank" className="text-neon underline">forum rules</a>.</span>
          </label>
        )}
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
