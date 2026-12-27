"use client";
import { Eye, EyeOff, ImagePlus, PenLine } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { savePost } from "@/lib/actions/posts";
import { stripExif } from "@/lib/strip-exif";
import { createClient } from "@/lib/supabase/client";
import { MentionTextarea } from "./mention-textarea";
import { Markdown } from "./markdown";

type Props = {
  userId: string;
  categories: { id: number; name: string }[];
  post?: { id: string; title: string; body: string; category_id: number; tags: string };
};

const box = "w-full rounded border border-line bg-surface px-3 py-2";

export function PostForm({ userId, categories, post }: Props) {
  const [state, submit, pending] = useActionState(savePost, {});
  const [body, setBody] = useState(post?.body ?? "");
  const [preview, setPreview] = useState(false);
  const [note, setNote] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      return setNote("Use a PNG, JPEG or WebP under 2 MB.");
    }
    setNote("Uploading…");
    const bucket = createClient().storage.from("post-images");
    const clean = await stripExif(file).catch(() => null);
    if (!clean || clean.size > 2 * 1024 * 1024) return setNote("Could not process that image. Try a smaller one.");
    const path = `${userId}/${crypto.randomUUID()}.${clean.type.split("/")[1]}`;
    const { error } = await bucket.upload(path, clean);
    if (error) return setNote("Upload failed.");
    setBody((b) => `${b}\n![image](${bucket.getPublicUrl(path).data.publicUrl})\n`);
    setNote("Image added.");
  }

  return (
    <form className="space-y-4 py-8"
      onSubmit={(e) => {
        e.preventDefault(); // keeps field values if validation fails
        const data = new FormData(e.currentTarget);
        data.set("body", body);
        startTransition(() => submit(data));
      }}>
      {post && <input type="hidden" name="id" value={post.id} />}
      <input name="title" required aria-label="Title" placeholder="Title" defaultValue={post?.title} className={box} />
      <select name="category_id" required aria-label="Category" defaultValue={post?.category_id ?? ""} className={box}>
        <option value="" disabled>Choose a category</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <input name="tags" aria-label="Tags" placeholder="Tags, comma separated" defaultValue={post?.tags} className={box} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={!preview} onClick={() => setPreview(false)} className={`btn ${preview ? "" : "btn-on"}`}>
          <PenLine size={15} />Write
        </button>
        <button type="button" aria-pressed={preview} onClick={() => setPreview(true)} className={`btn ${preview ? "btn-on" : ""}`}>
          <Eye size={15} />Preview
        </button>
        <label className="btn sm:ml-auto">
          <ImagePlus size={15} />Upload image
          <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp"
            onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <button type="button" className="btn" onClick={() => setBody((b) => `${b}\n\`\`\`spoiler\nflag or solution here\n\`\`\`\n`)}>
          <EyeOff size={15} />Add spoiler
        </button>
        <span aria-live="polite" className="w-full text-sm text-muted">{note}</span>
      </div>
      {preview
        ? <div className={box}><Markdown text={body} /></div>
        : <MentionTextarea rows={16} aria-label="Body in Markdown" placeholder="Write in Markdown"
            value={body} onValue={setBody} className={`${box} font-mono text-sm`} />}
      <button disabled={pending} className="rounded bg-neon px-5 py-3 font-semibold text-bg disabled:opacity-60">
        {pending ? "Saving…" : post ? "Save changes" : "Publish"}
      </button>
      <p aria-live="polite" className="text-red-500">{state.error}</p>
    </form>
  );
}
