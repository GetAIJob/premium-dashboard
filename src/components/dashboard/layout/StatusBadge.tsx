import { Activity } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Props {
  label?: string;
  showClock?: boolean;
}

export default function StatusBadge({ label = 'live', showClock = true }: Props) {
  const [now, setNow] = useState('');
  useEffect(() => {
    if (!showClock) return;
    const update = () =>
      setNow(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }),
      );
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [showClock]);

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass">
      <span className="relative flex items-center justify-center size-2">
        <span className="absolute inline-flex size-2 rounded-full bg-[--color-ok] opacity-70 animate-ping" />
        <span className="relative inline-flex size-1.5 rounded-full bg-[--color-ok]" />
      </span>
      <Activity className="size-3 text-[--color-text-2]" strokeWidth={2.25} />
      <span className="text-[11px] tabular text-[--color-text-2]">
        {label}
        {showClock && now ? ` · ${now}` : ''}
      </span>
    </div>
  );
}
