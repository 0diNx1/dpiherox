// Add your community's real social links here.
const social: { label: string; href: string }[] = [];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-4 py-8 text-sm text-muted">
        <p>DPIHEROX. Share research responsibly and test only what you are authorised to test.</p>
        <div className="flex gap-4">
          {social.map((s) => (
            <a key={s.href} href={s.href} rel="noopener noreferrer" target="_blank">{s.label}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}
