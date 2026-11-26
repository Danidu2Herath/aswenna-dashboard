import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="bg-section-light text-tertiary rounded-tile p-3">
        {icon ?? <Inbox className="size-5" />}
      </span>
      <div>
        <p className="font-heading text-base font-semibold">{title}</p>
        {description && <p className="text-soft mx-auto mt-1 max-w-sm text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}
