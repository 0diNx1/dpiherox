/** Card-shaped placeholders that match the feed and post layout. */
export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-3 rounded-lg bg-surface p-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse space-y-3 rounded-lg bg-raised p-4 motion-reduce:animate-none">
          <div className="flex gap-3">
            <div className="h-10 w-10 rounded-full bg-line" />
            <div className="flex-1 space-y-2"><div className="h-4 w-2/3 rounded bg-line" /><div className="h-3 w-1/3 rounded bg-line" /></div>
          </div>
          <div className="h-3 rounded bg-line" /><div className="h-3 w-4/5 rounded bg-line" />
        </div>
      ))}
    </div>
  );
}
