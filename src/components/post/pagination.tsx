import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages < 2) return null;
  // First, last and the neighbours of the current page.
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages);
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center justify-center gap-2 pt-2">
      {page > 1 && <Link href={href(page - 1)} className="btn" aria-label="Previous page"><ChevronLeft size={16} /></Link>}
      {shown.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - shown[i - 1] > 1 && <span className="text-muted">…</span>}
          <Link href={href(p)} aria-current={p === page ? "page" : undefined} className={`btn ${p === page ? "btn-primary" : ""}`}>{p}</Link>
        </span>
      ))}
      {page < pages && <Link href={href(page + 1)} className="btn" aria-label="Next page"><ChevronRight size={16} /></Link>}
    </nav>
  );
}
