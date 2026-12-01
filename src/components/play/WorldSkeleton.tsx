export function WorldSkeleton() {
  return (
    <div className="kv-skeleton space-y-6" aria-busy>
      <div className="h-36 animate-pulse rounded-3xl bg-ink/10" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-96 animate-pulse rounded-3xl bg-ink/10" />
        <div className="h-96 animate-pulse rounded-3xl bg-ink/10" />
      </div>
    </div>
  );
}
