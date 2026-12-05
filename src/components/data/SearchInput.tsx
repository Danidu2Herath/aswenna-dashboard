import { Search } from 'lucide-react';
import { strings } from '@/strings';
import { cn } from '@/lib/cn';

export function SearchInput({
  value,
  onChange,
  placeholder,
  label = strings.common.search,
  autoFocus,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
  autoFocus?: boolean;
  className?: string;
}) {
  return (
    <label className={cn('relative block', className)}>
      <Search className="text-soft pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? strings.common.searchPlaceholder}
        aria-label={label}
        autoFocus={autoFocus}
        className="bg-bg border-card-line text-text placeholder:text-soft focus:border-accent w-full rounded-pill border py-2 pr-4 pl-10 text-sm outline-none transition-colors duration-200"
      />
    </label>
  );
}
