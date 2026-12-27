import { UserCheck, UserPlus } from "lucide-react";
import { toggleFollow } from "@/lib/actions/follow";

export function FollowButton({ kind, target, following }: { kind: "post" | "user"; target: string; following: boolean }) {
  const Icon = following ? UserCheck : UserPlus;
  return (
    <form action={toggleFollow}>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="target" value={target} />
      <button aria-pressed={following} className={`btn !rounded-full !px-4 ${following ? "btn-on" : "btn-primary"}`}>
        <Icon size={16} />{following ? "Following" : "Follow"}
      </button>
    </form>
  );
}
