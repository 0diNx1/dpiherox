"use client";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

/** Records that the viewer has seen this post, including replies loaded so far. */
export function MarkRead({ id, replies }: { id: string; replies: number }) {
  useEffect(() => {
    createClient().rpc("mark_read", { p: id }).then(() => {});
  }, [id, replies]);
  return null;
}
