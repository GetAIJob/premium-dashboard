export function MetricCardSkeleton() {
  return (
    <div className="glass rounded-2xl p-5 h-[128px] animate-pulse">
      <div className="h-3 w-24 bg-white/5 rounded" />
      <div className="h-8 w-32 bg-white/5 rounded mt-4" />
      <div className="h-3 w-16 bg-white/5 rounded mt-5" />
    </div>
  );
}
