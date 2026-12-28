"use client";
import { Upload } from "lucide-react";
import { startTransition, useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { saveProfile } from "@/lib/actions/profile";
import { prepareImage } from "@/lib/strip-exif";
import { COUNTRY_CODES, countryName } from "@/lib/countries";
import { createClient } from "@/lib/supabase/client";
import { LINKS } from "@/lib/links";
import { Avatar } from "./avatar";

type Props = {
  profile: { id: string; username: string; bio: string | null; avatar_url: string | null; country: string | null; social_links: Record<string, string> };
};
const box = "mt-1 w-full rounded border border-line bg-surface px-3 py-2";

export function SettingsForm({ profile }: Props) {
  const [state, submit, pending] = useActionState(saveProfile, {});
  const [avatar, setAvatar] = useState(profile.avatar_url);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (state.message) toast.success(state.message);
    if (state.error) toast.error(state.error);
  }, [state]);

  async function upload(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 15 * 1024 * 1024) {
      return setNote("Use a PNG, JPEG or WebP under 15 MB.");
    }
    setNote("Uploading…");
    try {
      const clean = await prepareImage(file, 1024 * 1024, 512);
      const bucket = createClient().storage.from("avatars");
      const path = `${profile.id}/${crypto.randomUUID()}.${clean.type.split("/")[1]}`;
      const { error } = await bucket.upload(path, clean, { contentType: clean.type });
      if (error) throw error;
      setAvatar(bucket.getPublicUrl(path).data.publicUrl);
      setNote("Uploaded. Save to apply.");
    } catch {
      setNote("Upload failed. Try another image.");
    }
  }

  return (
    <form className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => submit(data));
    }}>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <Avatar url={avatar} name={profile.username} size={64} />
        <label className="btn">
          <Upload size={15} />Upload avatar
          <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp"
            onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <span aria-live="polite">{note}</span>
      </div>
      <input type="hidden" name="avatar_url" value={avatar ?? ""} />
      <label className="block">Username<input name="username" required defaultValue={profile.username} className={box} /></label>
      <label className="block">Bio<textarea name="bio" rows={4} maxLength={500} defaultValue={profile.bio ?? ""} className={box} /></label>
      <label className="block">Country (shown publicly, optional)
        <select name="country" defaultValue={profile.country ?? ""} className={box}>
          <option value="">Do not show</option>
          {COUNTRY_CODES.map((c) => <option key={c} value={c}>{countryName(c)}</option>)}
        </select>
      </label>
      {LINKS.map((k) => (
        <label key={k} className="block capitalize">{k}
          <input name={k} type="url" placeholder="https://" defaultValue={profile.social_links[k]} className={box} />
        </label>
      ))}
      <button disabled={pending} className="rounded bg-neon px-5 py-3 font-semibold text-bg">
        {pending ? "Saving…" : "Save profile"}
      </button>
      <p aria-live="polite" className={state.error ? "text-red-500" : "text-neon"}>{state.error ?? state.message}</p>
    </form>
  );
}
