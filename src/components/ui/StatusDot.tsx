import type { ServiceState } from '@/types';
import { cn } from '@/lib/cn';

const TONE: Record<ServiceState, string> = {
  up: 'bg-success',
  degraded: 'bg-warning',
  down: 'bg-danger',
};

export function StatusDot({ state, pulse = false }: { state: ServiceState; pulse?: boolean }) {
  return (
    <span className="relative inline-flex size-2.5 shrink-0">
      <span className={cn('size-2.5 rounded-full', TONE[state])} />
      {pulse && state === 'up' && (
        <span className={cn('absolute inset-0 animate-ping rounded-full opacity-60', TONE[state])} />
      )}
    </span>
  );
}
