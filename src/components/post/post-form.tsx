"use client";
import { TEMPLATES } from "@/lib/templates";
import { Toolbar } from "./draft-toolbar";
import { useDraft } from "./use-draft";
import { Eye, EyeOff, ImagePlus, PenLine } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { savePost } from "@/lib/actions/posts";
import { prepareImage } from "@/lib/strip-exif";
import { createClient } from "@/lib/supabase/client";
import { MentionTextarea } from "./mention-textarea";
import { Markdown } from "./markdown";

type Props = {
  userId: string;
  categories: { id: number; name: string }[];
  post?: { id: string; title: string; body: string; category_id: number; tags: string };
};

// Uploaded images at the end of the body are shown as thumbnails, not as links.
const TRAILING = /(?:\s*!\[image\]\([^)\s]+\))+\s*$/;
const urls = (md: string) => [...md.matchAll(/!\[image\]\(([^)\s]+)\)/g)].map((m) => m[1]);

const box = "w-full rounded border border-line bg-surface px-3 py-2";

export function PostForm({ userId, categories, post }: Props) {
  const [state, submit, pending] = useActionState(savePost, {});
  const [body, setBody] = useState((post?.body ?? "").replace(TRAILING, ""));
  const [images, setImages] = useState(() => urls(post?.body.match(TRAILING)?.[0] ?? ""));
  const [busy, setBusy] = useState(false);
  const draftKey = `draft:${userId}:${post?.id ?? "new"}`;
  const full = [body, ...images.map((u) => `![image](${u})`)].join("\n\n").trim();
  const [preview, setPreview] = useState(false);
  const [note, setNote] = useState("");

  const draft = useDraft(draftKey, full);

  function restore() {
    const d = draft.saved!;
    const fields = draft.form.current!.elements;
    for (const name of ["title", "category_id", "tags"] as const) {
      (fields.namedItem(name) as HTMLInputElement).value = d[name] ?? "";
    }
    setBody(d.body.replace(TRAILING, ""));
    setImages(urls(d.body.match(TRAILING)?.[0] ?? ""));
    draft.done(false);
    draft.touch();
  }

  async function upload(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 15 * 1024 * 1024) {
      return setNote("Use a PNG, JPEG or WebP under 15 MB.");
    }
    setBusy(true);
    setNote("Uploading…");
    try {
      const clean = await prepareImage(file, 2 * 1024 * 1024, 2560);
      const bucket = createClient().storage.from("post-images");
      const path = `${userId}/${crypto.randomUUID()}.${clean.type.split("/")[1]}`;
      const { error } = await bucket.upload(path, clean, { contentType: clean.type });
      if (error) throw error;
      setImages((list) => [...list, bucket.getPublicUrl(path).data.publicUrl]);
      setNote("Image added.");
    } catch {
      setNote("Upload failed. Try another image.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form ref={draft.form} onInput={draft.touch} className="space-y-4 py-8"
      onSubmit={(e) => {
        e.preventDefault(); // keeps field values if validation fails
        const data = new FormData(e.currentTarget);
        data.set("body", full);
        startTransition(() => submit(data));
      }}>
      {draft.saved && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-neon p-3 text-sm">
          You have an unsent draft.
          <button type="button" className="btn btn-primary" onClick={restore}>Restore</button>
          <button type="button" className="btn" onClick={() => draft.done(true)}>Discard</button>
        </div>
      )}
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
      <select aria-label="Insert a template" value="" className="btn"
        onChange={(e) => {
          const text = TEMPLATES[e.target.value as keyof typeof TEMPLATES];
          setBody((b) => (b.trim() ? `${b}\n\n${text}` : text));
          setPreview(false);
          draft.touch();
        }}>
        <option value="" disabled>Insert a template…</option>
        {Object.keys(TEMPLATES).map((t) => <option key={t}>{t}</option>)}
      </select>
      {!preview && <Toolbar onChange={(v) => { setBody(v); draft.touch(); }} />}
      {preview
        ? <div className={box}><Markdown text={full} /></div>
        : <MentionTextarea rows={16} aria-label="Body in Markdown" placeholder="Write in Markdown"
            value={body} onValue={setBody} className={`${box} font-mono text-sm`} />}
      {images.length > 0 && (
        <ul aria-label="Attached images" className="flex flex-wrap gap-3">
          {images.map((url) => (
            <li key={url} className="relative">
              <img src={url} alt="Attached" className="h-24 w-24 rounded-lg border border-line object-cover" />
              <button type="button" aria-label="Remove image" onClick={() => setImages((l) => l.filter((u) => u !== url))}
                className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-red-600 text-xs text-white">✕</button>
            </li>
          ))}
        </ul>
      )}
      <button disabled={pending || busy} className="rounded bg-neon px-5 py-3 font-semibold text-bg disabled:opacity-60">
        {pending ? "Saving…" : post ? "Save changes" : "Publish"}
      </button>
      <p aria-live="polite" className="text-danger">{state.error}</p>
    </form>
  );
}
