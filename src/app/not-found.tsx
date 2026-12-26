import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20">
      <h1 className="text-3xl font-bold">Page not available</h1>
      <p className="mt-2 text-muted">This page does not exist or has not been built yet.</p>
      <Link href="/" className="mt-4 inline-block text-cyan underline">Back to home</Link>
    </div>
  );
}
