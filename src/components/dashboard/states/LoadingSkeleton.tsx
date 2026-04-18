interface Props {
  height?: number | string;
  className?: string;
}

export default function LoadingSkeleton({ height = 128, className = '' }: Props) {
  return (
    <div
      className={`glass rounded-2xl p-5 animate-pulse ${className}`}
      style={{ minHeight: typeof height === 'number' ? `${height}px` : height }}
    >
      <div className="h-3 w-24 bg-white/5 rounded" />
      <div className="h-8 w-32 bg-white/5 rounded mt-4" />
      <div className="h-3 w-16 bg-white/5 rounded mt-5" />
    </div>
  );
}
