import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  hint?: string;
  icon?: ReactNode;
}

export default function EmptyState({ title, hint, icon }: Props) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6">
      <div className="size-10 rounded-xl glass flex items-center justify-center mb-3">
        {icon ?? <Inbox className="size-4 text-(color:--color-text-3)" strokeWidth={2} />}
      </div>
      <p className="text-sm text-(color:--color-text-2)">{title}</p>
      {hint && <p className="text-xs text-(color:--color-text-3) mt-1 max-w-xs">{hint}</p>}
    </div>
  );
}
