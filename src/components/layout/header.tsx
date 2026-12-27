"use client";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Bookmark, Search, SunMoon, Terminal } from "lucide-react";
import { NotificationBell } from "./notification-bell";
import { logout } from "@/lib/actions/auth";

const links = [["/forum", "Forum"], ["/categories", "Categories"], ["/leaderboard", "Leaderboard"], ["/about", "About"]];

export function Header({ username, unread = 0 }: { username?: string; unread?: number }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-sm font-semibold">
        <Link href="/" className="flex items-center gap-2 font-mono text-base text-neon"><Terminal size={22} />DPIHEROX</Link>
        <div className="order-last flex w-full gap-5 overflow-x-auto md:order-none md:w-auto">
          {links.map(([href, label]) => <Link key={href} href={href} className="py-2 hover:text-neon">{label}</Link>)}
        </div>
        <form action="/search" className="relative order-last w-full md:order-none md:ml-auto md:w-56">
          <Search size={16} className="absolute left-3 top-2.5 text-neon" />
          <input name="q" aria-label="Search" placeholder="Search…" className="w-full rounded-md bg-raised py-2 pl-9 pr-3 font-normal" />
        </form>
        <div className="ml-auto flex items-center gap-3 md:ml-0">
          <button aria-label="Toggle theme" className="p-2" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            <SunMoon size={18} />
          </button>
          {username ? (
            <>
              <Link href="/bookmarks" aria-label="Saved posts"><Bookmark size={18} /></Link>
              <NotificationBell initial={unread} />
              <Link href={`/profile/${username}`} className="max-w-28 truncate">{username}</Link>
              <form action={logout}><button className="text-muted">Log out</button></form>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-md bg-neon px-4 py-2 text-bg">Log in</Link>
              <Link href="/register">Create account</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
