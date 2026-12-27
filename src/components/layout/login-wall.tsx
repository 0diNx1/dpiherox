"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AuthForm } from "@/components/auth-form";
import { login } from "@/lib/actions/auth";

/** Inline prompt for guests; opens the login form once they scroll down to it. */
export function LoginWall({ next, text, popup = false }: { next: string; text: string; popup?: boolean }) {
  const marker = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!popup) return;
    const check = () => {
      const reached = window.scrollY > 50 && marker.current!.getBoundingClientRect().top < window.innerHeight;
      if (!reached) return;
      window.removeEventListener("scroll", check);
      dialog.current?.showModal();
    };
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [popup]);

  return (
    <div ref={marker} className="rounded-lg border border-neon bg-raised p-5 text-center">
      <p className="mb-3 font-semibold">{text}</p>
      <Link href={`/login?next=${encodeURIComponent(next)}`} className="inline-block rounded-md bg-neon px-5 py-2 font-semibold text-bg">Log in</Link>
      <Link href="/register" className="ml-4 underline">Create account</Link>
      <dialog ref={dialog} className="m-auto w-[min(92vw,26rem)] rounded-xl border border-line bg-surface px-5 text-left text-text backdrop:bg-black/70">
        <form method="dialog" className="pt-3 text-right"><button className="text-sm text-muted">Close ✕</button></form>
        <div className="[&>div]:py-4">
          <AuthForm title="Log in to continue" button="Log in" action={login} fields={["email", "password"]} next={next}>
            <p><Link href="/register" className="underline">Create an account</Link></p>
          </AuthForm>
        </div>
      </dialog>
    </div>
  );
}
