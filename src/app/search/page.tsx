import Link from "next/link";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PostLinks } from "@/components/post/post-links";

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string; tag?: string }> }) {
  const p = await searchParams;
  const q = String(p.q ?? "").trim().slice(0, 100);
  const tag = /^[a-z0-9-]{2,30}$/.test(String(p.tag)) ? p.tag! : "";
  const db = await createClient();
  const viewer = await getViewer();
  const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;

  const posts = tag
    ? await db.from("posts").select("id,title,post_tags!inner(tags!inner(name))")
        .eq("post_tags.tags.name", tag).is("deleted_at", null).order("created_at", { ascending: false }).limit(30)
    : q
      ? viewer
        ? await db.from("posts").select("id,title").textSearch("search", q, { type: "websearch", config: "english" })
          .is("deleted_at", null).order("created_at", { ascending: false }).limit(30)
        // Visitors search titles only; post text is closed to them.
        : await db.from("posts").select("id,title").ilike("title", like)
            .is("deleted_at", null).order("created_at", { ascending: false }).limit(30)
      : null;
  const others = q && !tag
    ? await Promise.all([
        db.from("profiles").select("username").ilike("username", like).limit(10),
        db.from("tags").select("name").ilike("name", like).limit(10),
        db.from("categories").select("name,slug").ilike("name", like),
      ])
    : null;
  if (posts?.error || others?.some((r) => r.error)) throw new Error("Search failed.");

  const groups = others && [
    { title: "Users", items: others[0].data!.map((u: any) => [u.username, `/profile/${u.username}`]) },
    { title: "Tags", items: others[1].data!.map((t: any) => [`#${t.name}`, `/search?tag=${t.name}`]) },
    { title: "Categories", items: others[2].data!.map((c: any) => [c.name, `/forum?category=${c.slug}`]) },
  ];

  return (
    <div className="mx-auto max-w-3xl py-8">
      <form className="flex gap-2">
        <input name="q" defaultValue={q} aria-label="Search" placeholder="Search posts, users, tags, categories"
          className="min-w-0 flex-1 rounded border border-line bg-surface px-3 py-2" />
        <button className="rounded bg-neon px-4 font-semibold text-bg">Search</button>
      </form>
      {tag && <p className="mt-4">Posts tagged #{tag}</p>}
      {groups?.filter((g) => g.items.length).map((g) => (
        <p key={g.title} className="mt-4 flex flex-wrap gap-3">
          <strong>{g.title}</strong>
          {g.items.map(([label, href]) => <Link key={href} href={href} className="text-cyan underline">{label}</Link>)}
        </p>
      ))}
      {posts && <div className="mt-6"><PostLinks posts={posts.data as any} empty="No matching posts." /></div>}
    </div>
  );
}
