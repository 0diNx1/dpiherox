"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, PlusCircle, Search, Trophy } from "lucide-react";

const tabs = [
  { href: "/forum", label: "Home", Icon: Home },
  { href: "/categories", label: "Categories", Icon: LayoutGrid },
  { href: "/create", label: "Post", Icon: PlusCircle },
  { href: "/search", label: "Search", Icon: Search },
  { href: "/leaderboard", label: "Ranks", Icon: Trophy },
];

export function MobileNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      {tabs.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
          className={`flex flex-col items-center gap-1 py-2 text-xs ${path === href ? "text-neon" : "text-muted"}`}>
          <Icon size={20} />{label}
        </Link>
      ))}
    </nav>
  );
}
