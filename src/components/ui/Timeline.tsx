import type { ReactNode } from 'react';
import { formatRelative } from '@/lib/format';

export interface TimelineEntry {
  id: string;
  title: string;
  meta?: string;
  at: string;
  icon?: ReactNode;
}

export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="flex flex-col gap-3.5">
      {entries.map((e) => (
        <li key={e.id} data-testid="timeline-entry" className="flex items-start gap-3">
          <span className="bg-tertiary/12 text-tertiary mt-0.5 grid size-7 shrink-0 place-items-center rounded-tile">
            {e.icon ?? <span className="bg-tertiary size-1.5 rounded-full" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{e.title}</p>
            {e.meta && <p className="text-soft truncate text-xs">{e.meta}</p>}
          </div>
          <span className="text-soft shrink-0 text-xs whitespace-nowrap">{formatRelative(e.at)}</span>
        </li>
      ))}
    </ol>
  );
}
