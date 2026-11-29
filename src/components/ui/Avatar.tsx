import { cn } from '@/lib/cn';

function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'sm' ? 'size-7 text-[10px]' : size === 'lg' ? 'size-12 text-sm' : 'size-9 text-xs';
  return (
    <span
      className={cn(
        'bg-tertiary/12 text-tertiary inline-flex shrink-0 items-center justify-center rounded-full font-semibold',
        dim,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}
