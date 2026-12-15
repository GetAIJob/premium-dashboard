import { Activity } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Props {
  label?: string;
  showClock?: boolean;
}

/** Static status dot (no infinite CSS animation). The clock updates once a second but is hidden from AT. */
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
      <span aria-hidden="true" className="inline-flex size-2 rounded-full bg-(--color-ok)" />
      <Activity aria-hidden="true" className="size-3 text-(color:--color-text-2)" strokeWidth={2.25} />
      <span className="text-[11px] tabular text-(color:--color-text-2)">
        {label}
        {showClock && (
          <span aria-hidden="true" className="inline-block min-w-[10ch] whitespace-pre">
            {' · '}
            {now || '--:--:--'}
          </span>
        )}
      </span>
    </div>
  );
}
