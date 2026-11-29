import type { ServiceState } from '@/types';
import { cn } from '@/lib/cn';

const TONE: Record<ServiceState, string> = {
  up: 'bg-success',
  degraded: 'bg-warning',
  down: 'bg-danger',
};

export function UptimeBar({ samples }: { samples: ServiceState[] }) {
  return (
    <div className="flex items-end gap-[2px]" aria-label="24 hour uptime">
      {samples.map((s, i) => (
        <span
          key={i}
          data-state={s}
          title={`${23 - i}h ago: ${s}`}
          className={cn('h-5 w-1 rounded-[2px]', TONE[s])}
        />
      ))}
    </div>
  );
}
