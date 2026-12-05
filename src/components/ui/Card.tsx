import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Card({
  children,
  className,
  interactive = false,
  padded = true,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  padded?: boolean;
  onClick?: () => void;
}) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      className={cn(
        'bg-surface/88 border-card-line rounded-card border shadow-card transition-all duration-300',
        padded && 'p-5',
        onClick && 'w-full text-left',
        interactive && 'hover:-translate-y-1 hover:shadow-lift cursor-pointer',
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <h3 className="font-heading text-lg font-semibold">{title}</h3>
        {subtitle && <p className="text-soft mt-0.5 text-sm">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
