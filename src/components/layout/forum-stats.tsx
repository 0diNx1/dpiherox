import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export async function ForumStats() {
  const db = await createClient();
  const count = (t: string) => db.from(t).select("id", { count: "exact", head: true });
  const [members, posts, comments, newest, tags] = await Promise.all([
    count("profiles"), count("posts"), count("comments"),
    db.from("profiles").select("username").order("created_at", { ascending: false }).limit(1),
    db.from("tags").select("name,post_tags(count)").limit(100),
  ]);
  const popular = ((tags.data ?? []) as any[])
    .map((t) => ({ name: t.name as string, n: t.post_tags[0]?.count ?? 0 }))
    .filter((t) => t.n > 0).sort((a, b) => b.n - a.n).slice(0, 12);
  const latest = newest.data?.[0]?.username;
  return (
    <>
      <section className="rounded-lg bg-surface p-4 text-sm">
        <h2 className="mb-2 text-muted">Forum statistics</h2>
        {([["Members", members.count], ["Discussions", posts.count], ["Replies", comments.count]] as const).map(([k, v]) => (
          <p key={k} className="flex justify-between py-1">{k}<span className="font-mono text-neon">{v ?? 0}</span></p>
        ))}
        {latest && <p className="mt-2 truncate border-t border-line pt-2">Newest: <Link href={`/profile/${latest}`} className="text-neon">{latest}</Link></p>}
      </section>
      {popular.length > 0 && (
        <section className="rounded-lg bg-surface p-4 text-sm">
          <h2 className="mb-2 text-muted">Popular tags</h2>
          <div className="flex flex-wrap gap-2">
            {popular.map((t) => <Link key={t.name} href={`/search?tag=${t.name}`} className="rounded-full border border-line px-3 py-1 hover:text-neon">#{t.name}</Link>)}
          </div>
        </section>
      )}
    </>
  );
}
