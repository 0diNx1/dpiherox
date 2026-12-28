"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Avatar } from "@/components/profile/avatar";

type Member = { username: string; avatar_url: string | null };

export function OnlineMembers({ me }: { me: string }) {
  const [list, setList] = useState<Member[]>([]);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const db = createClient();
    const tick = async () => {
      if (document.hidden) return;
      await db.rpc("ping");
      const [online, own] = await Promise.all([db.rpc("online_members"), db.from("presence").select("hidden").maybeSingle()]);
      if (online.data) setList(online.data as Member[]);
      if (own.data) setHidden(own.data.hidden);
    };
    tick();
    const timer = setInterval(tick, 60000);
    return () => clearInterval(timer);
  }, []);

  async function toggle() {
    const { error } = await createClient().rpc("set_hidden", { value: !hidden });
    if (error) return;
    setHidden(!hidden);
    setList((l) => (hidden ? l : l.filter((m) => m.username !== me)));
  }

  return (
    <section className="rounded-lg bg-surface p-4 text-sm">
      <h2 className="mb-2 text-muted">Online now <span className="font-mono text-neon">{list.length}</span></h2>
      <ul className="space-y-2">
        {list.map((m) => (
          <li key={m.username}>
            <Link href={`/profile/${m.username}`} className="flex items-center gap-2 hover:text-neon">
              <Avatar url={m.avatar_url} name={m.username} size={28} /><span className="truncate">{m.username}</span>
              <span aria-hidden className="ml-auto h-2 w-2 rounded-full bg-neon" />
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" onClick={toggle} className="mt-3 text-xs text-muted underline">
        {hidden ? "You appear offline. Show me" : "Appear offline"}
      </button>
    </section>
  );
}
