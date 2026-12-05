import { cn } from '@/lib/cn';

export interface TabItem {
  value: string;
  label: string;
  count?: number;
}

export function Tabs({
  items,
  value,
  onChange,
}: {
  items: TabItem[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div role="tablist" className="border-card-line flex gap-1 border-b">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              '-mb-px border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors duration-200',
              active
                ? 'border-accent text-accent-text'
                : 'text-soft hover:text-text border-transparent',
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span className="text-soft ml-1.5 text-xs">{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
