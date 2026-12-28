"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

const messages: Record<string, string> = {
  published: "Your post is published",
  updated: "Changes saved",
  deleted: "Post deleted",
};

/** Shows the message for ?toast=... once, then removes it from the address. */
export function UrlToast() {
  const params = useSearchParams();
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    const key = params.get("toast");
    if (!key || !messages[key]) return;
    toast.success(messages[key], { id: key });
    // The post was saved, so its local draft is no longer needed.
    if (key !== "deleted") {
      const draft = key === "published" ? ":new" : `:${path.split("/")[2]}`;
      try {
        Object.keys(localStorage).filter((k) => k.startsWith("draft:") && k.endsWith(draft)).forEach((k) => localStorage.removeItem(k));
      } catch {}
    }
    const rest = new URLSearchParams(params);
    rest.delete("toast");
    router.replace(rest.size ? `${path}?${rest}` : path, { scroll: false });
  }, [params, path, router]);
  return null;
}
