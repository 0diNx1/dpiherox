import Link from "next/link";
import { BookOpen, Bug, Code, Crosshair, FileSearch, Flag, Globe, GraduationCap, Info, MessageSquare, Network, Shield, Skull, Smartphone, Terminal, Wrench } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth";
import { OnlineMembers } from "@/components/social/online";
import { ForumStats } from "@/components/layout/forum-stats";
import { Avatar } from "@/components/profile/avatar";

const groups = [
  { title: "Offensive", items: { "web-application-security": Globe, "bug-bounty-hunting": Bug, "penetration-testing": Crosshair, "android-security": Smartphone } },
  { title: "Defensive", items: { "digital-forensics": FileSearch, "malware-analysis": Skull, "network-security": Network } },
  { title: "Practice", items: { "ctf-challenges": Flag, "write-ups-tutorials": BookOpen, "linux-kali-linux": Terminal } },
  { title: "General", items: { "general-cybersecurity": Shield, "programming-development": Code, "career-certifications": GraduationCap, "tools-resources": Wrench } },
];
const card = "rounded-lg bg-surface p-4";
const row = "flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium hover:bg-raised";

export default async function ForumLayout({ children }: { children: React.ReactNode }) {
  const db = await createClient();
  const [viewer, categories, top, staff] = await Promise.all([
    getViewer(),
    db.from("categories").select("name,slug,posts(count)").order("id"),
    db.from("profiles").select("username,avatar_url,reputation,bio").order("reputation", { ascending: false }).limit(1),
    db.from("profiles").select("username,avatar_url,public_role").eq("public_role", "moderator").limit(5),
  ]);
  const all = categories.data ?? [];
  const known = groups.flatMap((g) => Object.keys(g.items));
  const sections = [
    ...groups.map((g) => ({ title: g.title, list: all.filter((c) => c.slug in g.items).map((c) => ({ ...c, Icon: (g.items as any)[c.slug] })) })),
    { title: "Other", list: all.filter((c) => !known.includes(c.slug)).map((c) => ({ ...c, Icon: MessageSquare })) },
  ].filter((s) => s.list.length);

  const menu = sections.map((s) => (
    <div key={s.title} className="mt-4">
      <h2 className="px-2 pb-1 text-sm font-semibold text-muted">{s.title}</h2>
      {s.list.map(({ slug, name, posts, Icon }: any) => (
        <Link key={slug} href={`/forum?category=${slug}`} className={row}><Icon size={18} className="shrink-0 text-neon" /><span className="min-w-0 flex-1">{name}</span><span className="font-mono text-xs text-muted">{posts?.[0]?.count ?? 0}</span></Link>
      ))}
    </div>
  ));
  const best = top.data?.[0];

  return (
    <div className="grid items-start gap-5 py-5 lg:grid-cols-[15rem_minmax(0,1fr)_15rem]">
      <aside className={card}>
        <Link href={viewer ? "/create" : "/login?next=/create"} className="block rounded-md bg-neon py-2 text-center text-sm font-semibold text-bg">
          {viewer ? "Start a discussion" : "Log in and discuss"}
        </Link>
        <Link href="/forum" className={`${row} mt-2 bg-raised text-neon`}><MessageSquare size={18} />All discussions</Link>
        <details className="lg:hidden"><summary className="cursor-pointer px-2 py-2 text-sm">Categories</summary>{menu}</details>
        <div className="hidden lg:block">{menu}</div>
      </aside>
      <div className="min-w-0">{children}</div>
      <aside className="space-y-4">
        {viewer && best && (
          <section className={card}>
            <h2 className="mb-3 text-sm text-muted">Top contributor</h2>
            <Link href={`/profile/${best.username}`} className="flex items-center gap-3">
              <Avatar url={best.avatar_url} name={best.username} size={48} />
              <span className="min-w-0"><strong className="block truncate">{best.username}</strong>
                <span className="text-sm font-semibold text-neon">{best.reputation} reputation</span></span>
            </Link>
            {best.bio && <p className="mt-3 line-clamp-6 break-words rounded-md bg-raised p-3 text-sm">{best.bio}</p>}
          </section>
        )}
        {viewer && <OnlineMembers me={viewer.username} />}
        <ForumStats />
        <section className={card}>
          <h2 className="mb-2 text-sm text-muted">Forum staff</h2>
          {staff.data?.map((u) => (
            <Link key={u.username} href={`/profile/${u.username}`} className={row}>
              <Avatar url={u.avatar_url} name={u.username} size={36} />
              <span className="min-w-0"><span className="block truncate text-neon">{u.username}</span>
                <span className="block text-xs capitalize text-muted">{u.public_role}</span></span>
            </Link>
          ))}
          {!staff.data?.length && <p className="text-sm text-muted">No staff yet.</p>}
        </section>
        <section className={card}>
          <h2 className="mb-2 text-sm text-muted">More</h2>
          <Link href="/rules" className={row}><Flag size={18} className="text-muted" />Forum rules</Link>
          <Link href="/about" className={row}><Info size={18} className="text-muted" />About us</Link>
          {viewer && <Link href="/leaderboard" className={row}><Shield size={18} className="text-muted" />Leaderboard</Link>}
        </section>
      </aside>
    </div>
  );
}
