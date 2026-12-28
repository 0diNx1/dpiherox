import Link from "next/link";

export function PostLinks({ posts, empty }: { posts: { id: string; title: string; key?: string }[]; empty: string }) {
  if (!posts.length) return <p className="py-2 text-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-line">
      {posts.map((p) => (
        <li key={p.key ?? p.id}><Link href={`/post/${p.id}`} className="block break-words py-3 hover:text-cyan">{p.title}</Link></li>
      ))}
    </ul>
  );
}
