import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, CalendarDays, FileText, MessageSquare, Settings, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth";
import { isAvatar, isHttps, LINKS } from "@/lib/links";
import { FollowButton } from "@/components/post/follow-button";
import { PostLinks } from "@/components/post/post-links";
import { Avatar } from "@/components/profile/avatar";
import { CountryBadge } from "@/components/profile/country-badge";
import { RankBadge } from "@/components/profile/rank-badge";

const card = "rounded-lg bg-surface p-4";
const TABS = { posts: "Posts", comments: "Comments", writeups: "Write-ups" } as const;

export default async function Profile({ params, searchParams }: {
  params: Promise<{ username: string }>; searchParams: Promise<{ tab?: string }>;
}) {
  const { username } = await params;
  if (!/^[A-Za-z0-9_]{3,30}$/.test(username)) notFound();
  const q = (await searchParams).tab;
  const tab = q === "comments" || q === "writeups" ? q : "posts";
  const db = await createClient();
  const { data: user, error } = await db.from("profiles")
    .select("id,username,bio,avatar_url,social_links,reputation,public_role,country,cover_url,created_at,user_achievements(achievements(name))")
    .eq("username", username).maybeSingle();
  if (error) throw new Error(error.message);
  if (!user) notFound();
  const viewer = await getViewer();

  const [posts, writeups, comments, follow] = await Promise.all([
    db.from("posts").select("id,title", { count: "exact" })
      .eq("author_id", user.id).is("deleted_at", null).order("created_at", { ascending: false }).limit(10),
    db.from("posts").select("id,title,categories!inner(slug)").eq("author_id", user.id)
      .eq("categories.slug", "write-ups-tutorials").is("deleted_at", null).order("created_at", { ascending: false }).limit(20),
    viewer
      ? db.from("comments").select("id,post_id,created_at,post:posts!comments_post_id_fkey(title)", { count: "exact" })
          .eq("author_id", user.id).eq("removed", false).is("deleted_at", null).order("created_at", { ascending: false }).limit(10)
      : null,
    viewer
      ? db.from("user_follows").select("followed_id").eq("user_id", viewer.id).eq("followed_id", user.id).maybeSingle()
      : null,
  ]);
  const links = user.social_links as Record<string, string>;
  const badges = (user as any).user_achievements.map((u: any) => u.achievements.name as string);
  const next = [25, 100, 1000].find((n) => user.reputation < n);
  const stats = [
    [Star, "Reputation", user.reputation], [FileText, "Posts", posts.count ?? 0],
    [MessageSquare, "Comments", comments ? comments.count ?? 0 : "—"], [Award, "Badges", badges.length],
  ] as const;

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-lg bg-surface">
        {isAvatar(user.cover_url)
          ? <img src={user.cover_url} alt="" className="h-32 w-full object-cover sm:h-44" />
          : <div className="h-24 border-b border-line bg-raised [background-image:linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [background-size:24px_24px]" />}
        <div className="space-y-3 p-4">
          <div className="relative -mt-16 flex flex-wrap items-end justify-between gap-3">
            <span className="rounded-full border-4 border-surface"><Avatar url={user.avatar_url} name={user.username} size={96} /></span>
            {viewer?.id === user.id
              ? <Link href="/settings" className="btn"><Settings size={15} />Edit profile</Link>
              : viewer && (
                <div className="flex gap-2">
                  <Link href={`/messages/${user.username}`} className="btn !rounded-full">Message</Link>
                  <FollowButton kind="user" target={user.id} following={!!follow?.data} />
                </div>
              )}
          </div>
          <div>
            <h1 className="break-words text-2xl font-bold">{user.username}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
              <RankBadge reputation={user.reputation} role={user.public_role} />
              <CountryBadge code={user.country} full />
              <CalendarDays size={14} />Joined {user.created_at.slice(0, 10)}
            </p>
          </div>
          {user.bio && <p className="whitespace-pre-wrap break-words text-sm">{user.bio}</p>}
          <div className="flex flex-wrap gap-2">
            {LINKS.filter((k) => isHttps(links[k])).map((k) => (
              <a key={k} href={links[k]} target="_blank" rel="nofollow ugc noopener noreferrer" className="btn capitalize">{k}</a>
            ))}
          </div>
        </div>
      </section>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([Icon, label, value]) => (
          <div key={label} className={card}>
            <dt className="flex items-center gap-2 text-sm text-muted"><Icon size={15} className="text-neon" />{label}</dt>
            <dd className="font-mono text-2xl">{value}</dd>
          </div>
        ))}
      </dl>

      {next && (
        <div className={card}>
          <p className="mb-2 flex justify-between text-sm"><span>Next rank</span><span className="font-mono text-muted">{user.reputation} / {next}</span></p>
          <progress value={Math.max(user.reputation, 0)} max={next} aria-label="Progress to next rank" className="h-2 w-full accent-[var(--neon)]" />
        </div>
      )}

      {badges.length > 0 && (
        <section className={card}>
          <h2 className="mb-2 font-semibold">Badges</h2>
          <ul className="flex flex-wrap gap-2">
            {badges.map((b: string) => <li key={b} className="flex items-center gap-1.5 rounded-full border border-neon px-3 py-1 text-sm"><Award size={14} className="text-neon" />{b}</li>)}
          </ul>
        </section>
      )}

      <section className={card}>
        <nav className="mb-2 flex gap-2 border-b border-line pb-3">
          {Object.entries(TABS).map(([k, label]) => (
            <Link key={k} href={`/profile/${user.username}?tab=${k}`} scroll={false} className={`btn ${tab === k ? "btn-on" : ""}`}>{label}</Link>
          ))}
        </nav>
        {tab === "posts" && <PostLinks posts={posts.data ?? []} empty="No posts yet." />}
        {tab === "writeups" && <PostLinks posts={writeups.data ?? []} empty="No write-ups published." />}
        {tab === "comments" && (!viewer
          ? <p className="py-3 text-muted"><Link href="/login" className="underline">Log in</Link> to see comments.</p>
          : <PostLinks empty="No comments yet." posts={((comments?.data ?? []) as any[]).map((c) => ({
              key: c.id, id: c.post_id, title: `On ${c.post?.title} (${c.created_at.slice(0, 10)})`,
            }))} />)}
      </section>
    </div>
  );
}
