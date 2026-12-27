import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth";
import { isHttps, LINKS } from "@/lib/links";
import { FollowButton } from "@/components/post/follow-button";
import { Avatar } from "@/components/profile/avatar";
import { PostLinks } from "@/components/post/post-links";

export default async function Profile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  if (!/^[A-Za-z0-9_]{3,30}$/.test(username)) notFound();
  const db = await createClient();
  const { data: user, error } = await db.from("profiles")
    .select("id,username,bio,avatar_url,social_links,reputation,created_at,user_achievements(achievements(name))")
    .eq("username", username).maybeSingle();
  if (error) throw new Error(error.message);
  if (!user) notFound();

  const posts = () => db.from("posts").select("id,title", { count: "exact" })
    .eq("author_id", user.id).is("deleted_at", null).order("created_at", { ascending: false }).limit(5);
  const [recent, writeups, comments, viewer] = await Promise.all([
    posts(),
    db.from("posts").select("id,title,categories!inner(slug)").eq("author_id", user.id)
      .eq("categories.slug", "write-ups-tutorials").is("deleted_at", null).order("created_at", { ascending: false }).limit(20),
    db.from("comments").select("id,post_id,created_at,post:posts!comments_post_id_fkey(title)", { count: "exact" })
      .eq("author_id", user.id).eq("removed", false).is("deleted_at", null)
      .order("created_at", { ascending: false }).limit(5),
    getViewer(),
  ]);
  const following = viewer
    ? !!(await db.from("user_follows").select("followed_id").eq("user_id", viewer.id).eq("followed_id", user.id).maybeSingle()).data
    : false;
  const links = user.social_links as Record<string, string>;
  const badges = (user as any).user_achievements.map((u: any) => u.achievements.name as string);

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-8">
      <div className="flex items-center gap-4">
        <Avatar url={user.avatar_url} name={user.username} size={80} />
        <div className="min-w-0">
          <h1 className="break-words text-3xl font-bold">{user.username}</h1>
          <p className="text-sm text-muted">Joined {user.created_at.slice(0, 10)}</p>
          {viewer && viewer.id !== user.id && <FollowButton kind="user" target={user.id} following={following} />}
          {viewer?.id === user.id && <Link href="/settings" className="text-sm underline">Edit profile</Link>}
        </div>
      </div>
      {user.bio && <p className="whitespace-pre-wrap break-words">{user.bio}</p>}
      <p className="flex flex-wrap gap-4 text-cyan">
        {LINKS.filter((k) => isHttps(links[k])).map((k) => (
          <a key={k} href={links[k]} target="_blank" rel="nofollow ugc noopener noreferrer" className="capitalize underline">{k}</a>
        ))}
      </p>
      <p className="font-mono">{user.reputation} reputation, {recent.count ?? 0} posts, {comments.count ?? 0} comments</p>
      <ul className="flex flex-wrap gap-2">
        {badges.map((b: string) => <li key={b} className="rounded border border-neon px-3 py-1 text-sm">{b}</li>)}
      </ul>
      <section><h2 className="text-xl font-semibold">Recent posts</h2>
        <PostLinks posts={recent.data ?? []} empty="No posts yet." /></section>
      <section><h2 className="text-xl font-semibold">Recent comments</h2>
        <ul className="divide-y divide-line">
          {(comments.data as any[] | null)?.map((c) => (
            <li key={c.id}>
              <Link href={`/post/${c.post_id}`} className="block break-words py-3 hover:text-cyan">
                On {c.post?.title} ({c.created_at.slice(0, 10)})
              </Link>
            </li>
          ))}
        </ul>
        {!comments.data?.length && <p className="py-2 text-muted">No comments yet.</p>}
      </section>
      <section><h2 className="text-xl font-semibold">Write-ups</h2>
        <PostLinks posts={writeups.data ?? []} empty="No write-ups published." /></section>
    </div>
  );
}
