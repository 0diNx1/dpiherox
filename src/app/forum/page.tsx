import Link from "next/link";
import { redirect } from "next/navigation";
import { Pagination } from "@/components/post/pagination";
import { CountryBadge } from "@/components/profile/country-badge";
import { ChevronDown, Eye, MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/profile/avatar";
import { Markdown } from "@/components/post/markdown";
import { SeeMore } from "@/components/post/see-more";
import { VoteButtons } from "@/components/post/vote-buttons";
import { getViewer } from "@/lib/auth";
import { RankBadge } from "@/components/profile/rank-badge";
import { LoginWall } from "@/components/layout/login-wall";
import { ago, excerpt } from "@/lib/format";

const SIZE = 3;
const SORTS = {
  latest: ["last_activity_at", "By latest reply"], new: ["created_at", "Newest"],
  trending: ["score", "Trending this week"], discussed: ["comment_count", "Most discussed"],
} as const;
const pill = "flex items-center gap-1.5 rounded-full border border-line px-3 py-1";

export default async function Forum({ searchParams }: {
  searchParams: Promise<{ sort?: string; category?: string; page?: string; filter?: string }>;
}) {
  const q = await searchParams;
  const viewer = await getViewer();
  const limit = viewer ? SIZE : 3; // guests get a short preview
  const sort = (Object.keys(SORTS).includes(q.sort ?? "") ? q.sort : "latest") as keyof typeof SORTS;
  const page = !viewer ? 1 : Math.min(Math.max(Math.trunc(Number(q.page)) || 1, 1), 1000);
  const filter = q.filter === "unanswered" || q.filter === "solved" || (q.filter === "unread" && viewer) ? q.filter : "all";
  const db = await createClient();
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();

  // Visitors may only read public columns; the database refuses the rest.
  const shared = "id,deleted_at,author_id,title,official,pinned,locked,score,view_count,comment_count,created_at,last_activity_at,accepted_comment_id,solved,post_tags(tags(name)),author:profiles!posts_author_id_fkey(username,avatar_url,reputation,public_role,country),category:categories!inner(name,slug)";
  const columns: string = viewer
    ? `${shared},body,replies:comments!comments_post_id_fkey(body,created_at,author:profiles!comments_author_id_fkey(username,avatar_url))`
    : `${shared},preview`;
  // Unread: compare recent activity with what this member has opened. Plain table reads only.
  let unreadIds: string[] | null = null;
  let unreadError: { code: string; message: string } | null = null;
  if (filter === "unread" && viewer) {
    const recent = await db.from("posts").select("id,author_id,last_activity_at").is("deleted_at", null)
      .order("last_activity_at", { ascending: false }).limit(150);
    const reads = await db.from("post_reads").select("post_id,read_at").eq("user_id", viewer.id)
      .in("post_id", (recent.data ?? []).map((p) => p.id));
    unreadError = recent.error ?? reads.error;
    const readAt = new Map((reads.data ?? []).map((r) => [r.post_id, Date.parse(r.read_at)]));
    unreadIds = (recent.data ?? [])
      .filter((p) => {
        const read = readAt.get(p.id);
        return read === undefined ? p.author_id !== viewer.id : Date.parse(p.last_activity_at) > read;
      })
      .map((p) => p.id);
  }
  const source = db.from("posts").select(columns, { count: "exact" });
  let query = source.is("deleted_at", null);
  if (viewer) query = query.eq("replies.removed", false);
  if (q.category) query = query.eq("category.slug", q.category);
  if (unreadIds) query = query.in("id", unreadIds);
  if (filter === "unanswered") query = query.eq("comment_count", 0);
  if (filter === "solved") query = query.or("solved.eq.true,accepted_comment_id.not.is.null");
  if (sort === "trending") query = query.gte("created_at", weekAgo);
  if (viewer) {
    query = query.order("created_at", { referencedTable: "replies", ascending: false }).limit(1, { referencedTable: "replies" });
  }
  const { data, error, count } = await query
    .order("pinned", { ascending: false })
    .order(SORTS[sort][0], { ascending: false }).order("id")
    .range((page - 1) * limit, page * limit - 1);
  if (error?.code === "PGRST103") redirect("/forum"); // page number past the end
  const failure = unreadError ?? error;
  if (failure) {
    console.error("forum query", failure);
    return (
      <div className="space-y-2 rounded-lg bg-surface p-4">
        <p className="font-semibold">Could not load this list.</p>
        <p className="break-words font-mono text-sm text-muted">{failure.code}: {failure.message}</p>
        <Link href="/forum" className="btn">Show all discussions</Link>
      </div>
    );
  }
  const rows = data as any[];
  const mine = new Map<string, number>();
  if (viewer && rows.length) {
    const { data: votes } = await db.from("votes").select("post_id,value")
      .eq("user_id", viewer.id).in("post_id", rows.map((p) => p.id));
    votes?.forEach((v) => mine.set(v.post_id, v.value));
  }

  const seen = new Map<string, string>();
  if (viewer && rows.length) {
    const { data: reads } = await db.from("post_reads").select("post_id,read_at")
      .eq("user_id", viewer.id).in("post_id", rows.map((p) => p.id));
    reads?.forEach((r) => seen.set(r.post_id, r.read_at));
  }

  const href = (s: string, p = 1, f: string = filter) =>
    `/forum?${new URLSearchParams({ sort: s, page: String(p), filter: f, ...(q.category && { category: q.category }) })}`;

  return (
    <div className="space-y-3 rounded-lg bg-surface p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
      <details key={sort} className="relative w-fit text-sm">
        <summary className="flex cursor-pointer list-none items-center gap-8 rounded-md bg-raised px-3 py-2">
          {SORTS[sort][1]}<ChevronDown size={16} />
        </summary>
        <div className="absolute z-10 mt-1 w-full min-w-48 rounded-md border border-line bg-raised py-1">
          {Object.entries(SORTS).map(([k, v]) => <Link key={k} href={href(k)} className="block px-3 py-2 hover:text-neon">{v[1]}</Link>)}
        </div>
      </details>
      <div className="flex gap-1 text-sm capitalize">
        {["all", ...(viewer ? ["unread"] : []), "unanswered", "solved"].map((f) => (
          <Link key={f} href={href(sort, 1, f)} className={`rounded-md px-3 py-2 ${f === filter ? "bg-raised text-neon" : "text-muted"}`}>{f}</Link>
        ))}
      </div>
      </div>
      {q.category && <p className="text-sm">{rows[0]?.category.name ?? q.category}. <Link href="/forum" className="underline">Show all</Link></p>}

      {rows.map((p) => {
        const hot = p.created_at > weekAgo && (p.comment_count >= 10 || p.score >= 10);
        const reply = p.replies?.[0];
        const text: string = p.body ?? p.preview;
        const official: boolean = p.official;
        const author = official ? "DPIHEROX" : p.author.username;
        return (
          <article key={p.id} className={`overflow-hidden rounded-lg border bg-raised transition-colors hover:border-line ${hot ? "border-neon" : "border-transparent"}`}>
            {hot && <p className="float-right rounded-bl-lg bg-neon px-3 py-1 text-sm font-semibold text-bg">Hot topic</p>}
            <div className="space-y-3 p-4">
              <div className="flex gap-3">
                <Avatar url={official ? null : p.author.avatar_url} name={author} />
                <div className="min-w-0">
                  <Link href={`/post/${p.id}`} className="line-clamp-2 break-words font-semibold hover:text-neon">{p.title}</Link>
                  <p className="text-sm text-muted">
                    {official ? <strong className="text-neon">DPIHEROX</strong> : <><Link href={`/profile/${p.author.username}`}>{p.author.username}</Link> <RankBadge reputation={p.author.reputation} role={p.author.public_role} /> <CountryBadge code={p.author.country} /></>} • {ago(p.created_at)} • {p.category.name}
                  </p>
                </div>
              </div>
              <SeeMore preview={excerpt(text)} long={!!viewer && (text.length > 140 || /\n|```|!\[/.test(text.trim()))}>
                {viewer && <Markdown text={p.body} />}
              </SeeMore>
              <div className="flex flex-wrap gap-2 text-xs">
                {p.pinned && <span className="rounded border border-neon px-2 py-0.5 text-neon">Pinned</span>}
                {p.locked && <span className="rounded border border-line px-2 py-0.5 text-muted">Locked</span>}
                {viewer && seen.has(p.id) && new Date(p.last_activity_at) > new Date(seen.get(p.id)!) && (
                  <span className="rounded bg-red-600 px-2 py-0.5 text-white">New replies</span>
                )}
                {viewer && !seen.has(p.id) && (filter === "unread" || p.created_at > weekAgo) && p.author_id !== viewer.id && (
                  <span className="rounded bg-cyan px-2 py-0.5 text-bg">Unread</span>
                )}
                {(p.solved || p.accepted_comment_id) && <span className="rounded bg-neon px-2 py-0.5 font-semibold text-bg">Solved</span>}
                {p.post_tags.map((t: any) => <Link key={t.tags.name} href={`/search?tag=${t.tags.name}`} className="rounded bg-surface px-2 py-0.5 text-cyan">#{t.tags.name}</Link>)}
              </div>
              <div className="flex gap-2 text-sm text-muted">
                <VoteButtons variant="like" kind="post" target={p.id} score={p.score} mine={mine.get(p.id)}
                  disabled={viewer?.id === p.author_id} />
                <Link href={`/post/${p.id}`} className={`${pill} hover:text-neon`} aria-label="comments"><MessageSquare size={14} />{p.comment_count}</Link>
                <span className={pill} aria-label="views"><Eye size={14} />{p.view_count}</span>
              </div>
            </div>
            {reply && (
              <Link href={`/post/${p.id}`} className="flex items-center gap-3 border-t border-line px-4 py-3">
                <Avatar url={reply.author.avatar_url} name={reply.author.username} size={30} />
                <span className="min-w-0 text-sm">
                  <span className="block truncate">{excerpt(reply.body)}</span>
                  <span className="block text-muted">{reply.author.username} • {ago(reply.created_at)}</span>
                </span>
              </Link>
            )}
          </article>
        );
      })}
      {!rows.length && <p className="py-6 text-center text-muted">{{
        all: "No posts here yet. Start the first discussion.",
        unread: "You are all caught up. No unread discussions.",
        unanswered: "Every discussion has a reply.",
        solved: "Nothing solved yet. Open your post and choose Mark as solved, or accept a reply.",
      }[filter as "all" | "unread" | "unanswered" | "solved"]}</p>}
      {!viewer && rows.length > 0 && <LoginWall popup next="/forum" text="Log in to see more discussions and read full posts." />}
      {viewer && <Pagination page={page} pages={Math.ceil((count ?? 0) / limit)} href={(n) => href(sort, n)} />}
    </div>
  );
}
