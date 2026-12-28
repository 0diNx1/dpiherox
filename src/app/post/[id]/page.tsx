import { headings } from "@/lib/headings";
import { Avatar } from "@/components/profile/avatar";
import { PostLinks } from "@/components/post/post-links";
import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, CheckCircle2, Lock, Pin } from "lucide-react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth";
import { toggleBookmark } from "@/lib/actions/social";
import { CountryBadge } from "@/components/profile/country-badge";
import { RankBadge } from "@/components/profile/rank-badge";
import { setFlag, setSolved } from "@/lib/actions/follow";
import { FollowButton } from "@/components/post/follow-button";
import { MarkRead } from "@/components/post/mark-read";
import { LoginWall } from "@/components/layout/login-wall";
import { excerpt } from "@/lib/format";
import { Markdown } from "@/components/post/markdown";
import { PostActions } from "@/components/post/post-actions";
import { VoteButtons } from "@/components/post/vote-buttons";
import { Thread, type Comment } from "@/components/comment/thread";
import { CommentForm } from "@/components/comment/comment-form";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return {};
  const db = await createClient();
  // Only public columns, so link-preview bots see the same as visitors.
  const { data } = await db.from("posts").select("title,preview").eq("id", id).is("deleted_at", null).maybeSingle();
  if (!data) return {};
  const description = excerpt(data.preview) || "A discussion on DPIHEROX";
  return {
    title: `${data.title} | DPIHEROX`,
    description,
    openGraph: { title: data.title, description, type: "article", siteName: "DPIHEROX", url: `/post/${id}`, images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title: data.title, description, images: ["/opengraph-image"] },
  };
}

export default async function Page({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ tags?: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const db = await createClient();
  const viewer = await getViewer();
  if (!viewer) {
    const { data: teaser, error } = await db.from("posts")
      .select("title,preview,official,author:profiles!posts_author_id_fkey(username),category:categories(name)")
      .eq("id", id).is("deleted_at", null).maybeSingle();
    if (error) throw new Error(error.message);
    if (!teaser) notFound();
    const t = teaser as any;
    return (
      <article className="space-y-4 rounded-lg bg-surface p-5">
        <h1 className="break-words text-3xl font-bold">{t.title}</h1>
        <p className="text-sm text-muted">By {t.official ? "DPIHEROX" : t.author.username} in {t.category.name}</p>
        <p className="break-words">{excerpt(t.preview)}…</p>
        <LoginWall popup next={`/post/${id}`} text="Log in to read the full post and its replies." />
      </article>
    );
  }
  const [found, list] = await Promise.all([
    db.from("posts")
      .select("id,title,body,score,view_count,comment_count,created_at,author_id,accepted_comment_id,pinned,locked,official,solved,author:profiles!posts_author_id_fkey(username,reputation,public_role,country,avatar_url,bio,created_at),category:categories(name,slug),post_tags(tags(name))")
      .eq("id", id).is("deleted_at", null).maybeSingle(),
    db.from("comments")
      .select("id,parent_id,author_id,body,score,removed,created_at,author:profiles!comments_author_id_fkey(username,reputation,public_role,country)")
      .eq("post_id", id).is("deleted_at", null).order("created_at").limit(500),
  ]);
  if (found.error || list.error) throw new Error("Could not load the post.");
  if (!found.data) notFound();
  const post = found.data as any;
  const comments = list.data as unknown as Comment[];
  const official: boolean = post.official;

  const toc = headings(post.body);
  const related = (await db.from("posts").select("id,title,categories!inner(slug)")
    .eq("categories.slug", post.category.slug).neq("id", id).is("deleted_at", null)
    .order("score", { ascending: false }).limit(4)).data ?? [];
  const votes = new Map<string, number>();
  let saved = false;
  if (viewer) {
    // Comment ids go in batches so the request URL stays short.
    const mine = () => db.from("votes").select("post_id,comment_id,value").eq("user_id", viewer.id);
    const batches = [mine().eq("post_id", id)];
    for (let i = 0; i < comments.length; i += 100) {
      batches.push(mine().in("comment_id", comments.slice(i, i + 100).map((c) => c.id)));
    }
    const [b, ...found] = await Promise.all([
      db.from("bookmarks").select("post_id").eq("user_id", viewer.id).eq("post_id", id).maybeSingle(),
      ...batches,
    ]);
    found.forEach((r: any) => r.data?.forEach((x: any) => votes.set(x.comment_id ?? x.post_id, x.value)));
    saved = !!b.data;
  }
  const own = viewer?.id === post.author_id;
  const staff = !!viewer && viewer.role !== "member";
  const following = viewer
    ? !!(await db.from("post_follows").select("post_id").eq("user_id", viewer.id).eq("post_id", id).maybeSingle()).data
    : false;

  return (
    <article className="space-y-4 rounded-lg bg-surface p-5">
      {(await searchParams).tags && <p className="text-danger">Post saved, but tags failed. Edit to retry.</p>}
      <h1 className="break-words text-3xl font-bold">{post.title}</h1>
      <p className="text-sm text-muted">
        By {official ? <strong className="text-neon">DPIHEROX</strong> : <><Link href={`/profile/${post.author.username}`} className="underline">{post.author.username}</Link> <RankBadge reputation={post.author.reputation} role={post.author.public_role} /> <CountryBadge code={post.author.country} /></>} in{" "}
        <Link href={`/forum?category=${post.category.slug}`} className="underline">{post.category.name}</Link> on{" "}
        {post.created_at.slice(0, 10)}. {post.view_count} views.
      </p>
      <p className="flex flex-wrap gap-2 text-sm text-cyan">
        {post.post_tags.map((t: any) => (
          <Link key={t.tags.name} href={`/search?tag=${t.tags.name}`}>#{t.tags.name}</Link>
        ))}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <VoteButtons kind="post" target={id} score={post.score} mine={votes.get(id)} disabled={!viewer || own} />
        {viewer && (
          <form action={toggleBookmark}>
            <input type="hidden" name="target" value={id} />
            <button aria-pressed={saved} className={`btn ${saved ? "btn-on" : ""}`}>
              <Bookmark size={15} fill={saved ? "currentColor" : "none"} />{saved ? "Saved" : "Save"}
            </button>
          </form>
        )}
        <PostActions id={id} owner={own} />
        {viewer && <FollowButton kind="post" target={id} following={following} />}
        {staff && (["pinned", "locked"] as const).map((flag) => (
          <form key={flag} action={setFlag}>
            <input type="hidden" name="target" value={id} />
            <input type="hidden" name="flag" value={flag} />
            <input type="hidden" name="value" value={String(!post[flag])} />
            <button className={`btn ${post[flag] ? "btn-on" : ""}`}>
              {flag === "pinned" ? <Pin size={15} /> : <Lock size={15} />}
              {flag === "pinned" ? (post.pinned ? "Unpin" : "Pin") : (post.locked ? "Unlock" : "Lock")}
            </button>
          </form>
        ))}
        {(own || staff) && (
          <form action={setSolved}>
            <input type="hidden" name="target" value={id} />
            <input type="hidden" name="value" value={String(!(post.solved || post.accepted_comment_id))} />
            <button className={`btn ${post.solved || post.accepted_comment_id ? "btn-on" : ""}`}>
              <CheckCircle2 size={15} />{post.solved || post.accepted_comment_id ? "Solved (undo)" : "Mark as solved"}
            </button>
          </form>
        )}
        {viewer && <MarkRead id={id} replies={post.comment_count} />}
      </div>
      {toc.length >= 3 && (
        <nav aria-label="Contents" className="rounded-lg border border-line bg-raised p-3 text-sm">
          <h2 className="mb-1 font-semibold">Contents</h2>
          <ul>
            {toc.map((h, i) => (
              <li key={i} style={{ paddingLeft: (h.level - 1) * 12 }}><a href={`#${h.id}`} className="block py-1 hover:text-neon">{h.text}</a></li>
            ))}
          </ul>
        </nav>
      )}
      <Markdown text={post.body} />
      <aside aria-label="Author" className="flex gap-4 rounded-lg bg-raised p-4">
        <Avatar url={official ? null : post.author.avatar_url} name={official ? "DPIHEROX" : post.author.username} size={56} />
        {official ? <p className="self-center font-semibold text-neon">DPIHEROX</p> : (
          <div className="min-w-0 text-sm">
            <p className="flex flex-wrap items-center gap-2">
              <Link href={`/profile/${post.author.username}`} className="text-base font-semibold hover:text-neon">{post.author.username}</Link>
              <RankBadge reputation={post.author.reputation} role={post.author.public_role} />
              <CountryBadge code={post.author.country} />
            </p>
            <p className="text-muted">{post.author.reputation} reputation, joined {post.author.created_at.slice(0, 10)}</p>
            {post.author.bio && <p className="line-clamp-3 break-words">{post.author.bio}</p>}
          </div>
        )}
      </aside>
      {related.length > 0 && (
        <section><h2 className="font-semibold">Related posts</h2><PostLinks posts={related} empty="" /></section>
      )}
      <section className="border-t border-line pt-4">
        <h2 className="text-xl font-semibold">Comments ({post.comment_count})</h2>
        {post.locked && <p className="my-2 rounded border border-line p-3 text-sm">This discussion is locked. New replies are closed.</p>}
        {viewer ? (!post.locked || staff) && <CommentForm postId={id} /> : <p><Link href={`/login?next=/post/${id}`} className="underline">Log in</Link> to comment and vote.</p>}
        <Thread parent={null} depth={0} ctx={{ all: comments, postId: id, postAuthor: post.author_id,
          accepted: post.accepted_comment_id, viewer: viewer?.id, locked: post.locked, staff, votes }} />
      </section>
    </article>
  );
}
