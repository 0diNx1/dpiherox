"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { Bookmark, ChevronDown, Mail, Info, LogOut, Search, Settings, Shield, SunMoon, Terminal, Trophy, User } from "lucide-react";
import { logout } from "@/lib/actions/auth";
import { Avatar } from "@/components/profile/avatar";
import { NotificationBell } from "./notification-bell";

const links = [["/forum", "Forum"], ["/categories", "Categories"], ["/leaderboard", "Leaderboard"], ["/about", "About"]];
const item = "flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-surface hover:text-neon";

export type HeaderUser = { username: string; avatarUrl: string | null; staff: boolean };

export function Header({ user, unread = 0 }: { user?: HeaderUser; unread?: number }) {
  const { resolvedTheme, setTheme } = useTheme();
  const path = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);

  // Close the menu on navigation, outside click or Escape.
  useEffect(() => { menu.current?.removeAttribute("open"); }, [path]);
  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menu.current?.contains(e.target as Node)) {
        menu.current?.removeAttribute("open");
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <nav className="mx-auto flex max-w-6xl items-center gap-5 px-4 py-3 text-sm font-semibold">
        <Link href="/forum" className="flex items-center gap-2 font-mono text-base text-neon"><Terminal size={22} />DPIHEROX</Link>
        <div className="hidden gap-5 md:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className={`py-2 hover:text-neon ${path === href ? "text-neon" : ""}`}>{label}</Link>
          ))}
        </div>
        <form action="/search" className="relative ml-auto hidden w-56 md:block">
          <Search size={16} className="absolute left-3 top-2.5 text-neon" />
          <input name="q" aria-label="Search" placeholder="Search…" className="w-full rounded-md bg-raised py-2 pl-9 pr-3 font-normal" />
        </form>
        <div className="ml-auto flex items-center gap-3 md:ml-0">
          <button aria-label="Toggle theme" className="p-2" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            <SunMoon size={18} />
          </button>
          {user ? (
            <>
              <NotificationBell initial={unread} />
              <details ref={menu} className="relative">
                <summary aria-label="Account menu" className="flex cursor-pointer list-none items-center gap-1">
                  <Avatar url={user.avatarUrl} name={user.username} size={32} />
                  <ChevronDown size={14} />
                </summary>
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-lg border border-line bg-raised py-1 font-normal shadow-xl">
                  <p className="truncate border-b border-line px-4 py-2 font-semibold">{user.username}</p>
                  <Link href={`/profile/${user.username}`} className={item}><User size={16} />My profile</Link>
                  <Link href="/messages" className={item}><Mail size={16} />Messages</Link>
                  <Link href="/bookmarks" className={item}><Bookmark size={16} />Saved posts</Link>
                  <Link href="/settings" className={item}><Settings size={16} />Settings</Link>
                  <Link href="/leaderboard" className={`${item} md:hidden`}><Trophy size={16} />Leaderboard</Link>
                  <Link href="/about" className={`${item} md:hidden`}><Info size={16} />About</Link>
                  {user.staff && <Link href="/admin" className={item}><Shield size={16} />Admin dashboard</Link>}
                  <form action={logout} className="border-t border-line">
                    <button className={`${item} text-danger`}><LogOut size={16} />Log out</button>
                  </form>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-md bg-neon px-4 py-2 text-bg">Log in</Link>
              <Link href="/register" className="hidden sm:block">Create account</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
