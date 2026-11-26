import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { strings } from '@/strings';

export function Drawer({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/35 backdrop-blur-sm" onClick={onClose} />
      <aside
        role="dialog"
        aria-label={title}
        className="bg-surface border-card-line absolute top-0 right-0 h-full w-full max-w-md overflow-y-auto border-l p-6 shadow-float"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-heading text-xl font-semibold">{title}</h2>
          <button onClick={onClose} aria-label={strings.common.close} className="text-soft hover:text-text">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </aside>
    </div>
  );
}
