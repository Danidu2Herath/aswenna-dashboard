import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { Sparkline } from '@/components/charts/Sparkline';
import { cn } from '@/lib/cn';

export function StatCard({
  label,
  value,
  delta,
  icon: Icon,
  trend,
  footer,
  tone = 'accent',
}: {
  label: string;
  value: string | number;
  delta?: { value: string; positive: boolean };
  icon?: LucideIcon;
  trend?: number[];
  footer?: ReactNode;
  tone?: 'accent' | 'tertiary';
}) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-soft truncate text-sm">{label}</p>
          <p className="font-heading tabular mt-1.5 text-3xl font-semibold">{value}</p>
        </div>
        {Icon && (
          <span
            className={cn(
              'grid size-10 shrink-0 place-items-center rounded-tile',
              tone === 'accent' ? 'bg-accent/10 text-accent-text' : 'bg-tertiary/12 text-tertiary',
            )}
          >
            <Icon className="size-5" />
          </span>
        )}
      </div>
      {trend && <Sparkline values={trend} tone={tone} />}
      {delta && (
        <p className="text-xs">
          <span className={delta.positive ? 'text-success font-medium' : 'text-danger font-medium'}>
            {delta.value}
          </span>
        </p>
      )}
      {footer}
    </Card>
  );
}
