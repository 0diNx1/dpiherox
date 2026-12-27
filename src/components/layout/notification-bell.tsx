"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

/** Unread badge. Refreshes on navigation, on tab focus and every 30 seconds. */
export function NotificationBell({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);
  const path = usePathname();
  useEffect(() => setCount(initial), [initial]);
  useEffect(() => {
    const db = createClient();
    const load = async () => {
      if (document.hidden) return;
      const { count, error } = await db.from("notifications")
        .select("*", { count: "exact", head: true }).is("read_at", null);
      if (!error) setCount(count ?? 0);
    };
    load();
    const timer = setInterval(load, 30000);
    document.addEventListener("visibilitychange", load);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [path]);

  return (
    <Link href="/notifications" aria-label={`Notifications, ${count} unread`} className="relative p-1">
      <Bell size={18} />
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 min-w-4 rounded-full bg-red-600 px-1 text-center text-[10px] leading-4 text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
