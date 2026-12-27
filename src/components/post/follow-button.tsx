import { toggleFollow } from "@/lib/actions/follow";

export function FollowButton({ kind, target, following }: { kind: "post" | "user"; target: string; following: boolean }) {
  return (
    <form action={toggleFollow}>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="target" value={target} />
      <button aria-pressed={following} className={`rounded-full border px-3 py-1 text-sm ${following ? "border-neon text-neon" : "border-line"}`}>
        {following ? "Following" : "Follow"}
      </button>
    </form>
  );
}
