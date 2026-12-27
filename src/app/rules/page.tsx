import { Ban, Bug, EyeOff, Handshake, MessageSquareWarning, ShieldCheck, Tag, UserX } from "lucide-react";

export const metadata = { title: "Forum rules | DPIHEROX" };

const rules = [
  { Icon: Handshake, title: "Respect everyone", text: "Criticise ideas, not people. Beginners are welcome, and no question is too basic." },
  { Icon: MessageSquareWarning, title: "No harmful or abusive language", text: "No insults, hate speech, harassment, threats or sexual content." },
  { Icon: ShieldCheck, title: "Authorised testing only", text: "Discuss testing on your own lab, CTF targets or programmes that give permission." },
  { Icon: Ban, title: "No illegal requests or trading", text: "No account hacking requests, malware for sale, stolen accounts, carding or cracked software." },
  { Icon: UserX, title: "Protect privacy", text: "Never post leaked data, credentials, personal details or screenshots that expose someone." },
  { Icon: Bug, title: "Disclose responsibly", text: "Do not publish an unfixed vulnerability without the owner’s permission or the programme’s approval." },
  { Icon: EyeOff, title: "Hide spoilers", text: "Put CTF flags and solutions in spoiler blocks, and never share flags from a live event." },
  { Icon: Tag, title: "Keep it useful", text: "Use a clear title and the right category. No spam, advertising or repeated posts." },
];

export default function Rules() {
  return (
    <div className="space-y-3 rounded-lg bg-surface p-4">
      <header className="border-b border-line pb-3">
        <p className="font-mono text-sm text-neon">$ cat /etc/dpiherox/rules</p>
        <h1 className="text-3xl font-bold">Forum rules</h1>
        <p className="text-muted">Learn, share and help each other stay on the right side of the law.</p>
      </header>
      <ol className="space-y-2">
        {rules.map(({ Icon, title, text }, i) => (
          <li key={title} className="flex gap-3 rounded-lg bg-raised p-4">
            <Icon size={22} className="shrink-0 text-neon" />
            <div>
              <h2 className="font-semibold"><span className="font-mono text-muted">{String(i + 1).padStart(2, "0")}</span> {title}</h2>
              <p className="text-sm">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="rounded-lg border border-neon p-4 text-sm">
        Moderators may remove content, lock discussions, or suspend or ban accounts that break these rules.
        Use the Report button on any post or comment to flag a problem.
      </p>
    </div>
  );
}
