import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/profile/avatar";

export default async function Leaderboard() {
  const db = await createClient();
  const { data, error } = await db.from("profiles")
    .select("username,avatar_url,reputation").order("reputation", { ascending: false }).order("created_at").limit(50);
  if (error) throw new Error(error.message);
  return (
    <div className="mx-auto max-w-xl py-8">
      <h1 className="mb-4 text-3xl font-bold">Leaderboard</h1>
      <ol className="divide-y divide-line">
        {data.map((u, i) => (
          <li key={u.username} className="flex items-center gap-4 py-3">
            <span className="w-8 font-mono text-muted">{i + 1}</span>
            <Avatar url={u.avatar_url} name={u.username} />
            <Link href={`/profile/${u.username}`} className="min-w-0 flex-1 truncate">{u.username}</Link>
            <span className="font-mono text-neon">{u.reputation}</span>
          </li>
        ))}
      </ol>
      {!data.length && <p className="text-muted">No members yet.</p>}
    </div>
  );
}
