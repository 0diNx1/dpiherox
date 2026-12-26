export default function Loading() {
  return (
    <div className="space-y-4 py-14" aria-label="Loading">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-12 animate-pulse rounded bg-surface motion-reduce:animate-none" />
      ))}
    </div>
  );
}
