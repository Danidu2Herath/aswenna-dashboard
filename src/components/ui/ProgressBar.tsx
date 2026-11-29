import { cn } from '@/lib/cn';

export function ProgressBar({
  value,
  max = 100,
  tone = 'accent',
  className,
}: {
  value: number;
  max?: number;
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'tertiary';
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const fill = {
    accent: 'bg-accent',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    tertiary: 'bg-tertiary',
  }[tone];
  return (
    <div className={cn('bg-card-line/60 h-1.5 w-full overflow-hidden rounded-pill', className)}>
      <div
        className={cn('h-full rounded-pill transition-all duration-300', fill)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
