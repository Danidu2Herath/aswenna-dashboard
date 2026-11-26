import { useCallback, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const show = useCallback((m: string) => {
    setMessage(m);
    setTimeout(() => setMessage(null), 3200);
  }, []);
  return { message, show, dismiss: () => setMessage(null) };
}

export function Toast({
  message,
  onDismiss,
  tone = 'success',
}: {
  message: string | null;
  onDismiss: () => void;
  tone?: 'success' | 'danger';
}) {
  if (!message) return null;
  return (
    <div
      role="status"
      className={cn(
        'bg-surface border-card-line fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-pill border py-3 pr-3 pl-5 shadow-float',
      )}
    >
      <CheckCircle2 className={cn('size-4', tone === 'success' ? 'text-success' : 'text-danger')} />
      <span className="text-sm">{message}</span>
      <button onClick={onDismiss} className="text-soft hover:text-text">
        <X className="size-4" />
      </button>
    </div>
  );
}
