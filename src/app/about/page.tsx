export default function About() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 py-10">
      <h1 className="text-3xl font-bold">About DPIHEROX</h1>
      <p>DPIHEROX is a community for security researchers, penetration testers, bug bounty hunters, CTF players and developers to discuss work and publish write-ups.</p>
      <h2 className="text-xl font-semibold">Ground rules</h2>
      <p><a href="/rules" className="text-neon underline">Read the full forum rules</a></p>
      <ul className="list-disc pl-5">
        <li>Test only systems you own or are authorised to test.</li>
        <li>Disclose vulnerabilities responsibly and respect programme rules.</li>
        <li>Never post stolen data, credentials or other people’s personal information.</li>
      </ul>
    </div>
  );
}
