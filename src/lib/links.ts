export const LINKS = ["website", "github", "x"] as const;

/** Stored values can be written through the API, so check again before rendering. */
export function isHttps(value: unknown): value is string {
  try {
    return new URL(String(value)).protocol === "https:";
  } catch {
    return false;
  }
}

export function isAvatar(value: string | null): value is string {
  return !!value?.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/`);
}
