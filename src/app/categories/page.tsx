import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const db = await createClient();
  const { data, error } = await db.from("categories").select("name,slug").order("id");
  if (error) throw new Error(error.message);
  return (
    <ul className="grid gap-x-8 py-8 sm:grid-cols-2">
      {data.map((c) => (
        <li key={c.slug} className="border-b border-line">
          <Link href={`/forum?category=${c.slug}`} className="block py-4 hover:text-cyan">{c.name}</Link>
        </li>
      ))}
    </ul>
  );
}
