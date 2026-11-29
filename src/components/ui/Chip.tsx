import { cn } from '@/lib/cn';

export type ChipVariant = 'measured' | 'estimated' | 'planned' | 'neutral' | 'note' | 'live';

const STYLES: Record<ChipVariant, string> = {
  measured: 'bg-[var(--chip-measured-bg)] text-[var(--chip-measured-fg)]',
  estimated: 'bg-[var(--chip-estimated-bg)] text-[var(--chip-estimated-fg)]',
  planned: 'bg-[var(--chip-planned-bg)] text-[var(--chip-planned-fg)]',
  neutral: 'bg-[var(--chip-neutral-bg)] text-[var(--chip-neutral-fg)]',
  note: 'bg-[var(--chip-note-bg)] text-[var(--chip-note-fg)]',
  live: 'bg-[var(--chip-live-bg)] text-[var(--chip-live-fg)]',
};

export function Chip({
  variant,
  label,
  className,
}: {
  variant: ChipVariant;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        STYLES[variant],
        className,
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-full bg-current',
          variant === 'live' && 'animate-pulse',
        )}
      />
      {label}
    </span>
  );
}
