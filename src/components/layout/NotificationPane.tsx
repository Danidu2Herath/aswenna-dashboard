import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router';
import { Bell } from 'lucide-react';
import { useRole } from '@/auth/RoleContext';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { formatDateTime } from '@/lib/format';
import { markNotificationsRead, notificationsFor, useStore } from '@/mock';
import { strings } from '@/strings';
import type { PilotNotification } from '@/types';

export function NotificationPane() {
  const { user } = useRole();
  const navigate = useNavigate();
  useStore();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const entries = notificationsFor(user);
  const unread = entries.filter((entry) => entry.readAt === null).length;

  useEffect(() => {
    if (open) content.current?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function openEntry(entry: PilotNotification) {
    const issue = markNotificationsRead(user, entry.id);
    setError(issue);
    if (!issue && entry.href) {
      close();
      navigate(entry.href);
    }
  }

  return (
    <>
      <button ref={trigger} type="button" aria-label={strings.common.notifications} aria-expanded={open}
        onClick={() => { setError(null); setOpen(true); }}
        className="border-card-line text-soft hover:text-text relative grid size-9 shrink-0 place-items-center rounded-full border">
        <Bell className="size-4" />
        {unread > 0 && <span aria-hidden="true" className="bg-danger absolute top-2 right-2 size-1.5 rounded-full" />}
        <span className="sr-only" aria-live="polite">{unread} unread</span>
      </button>
      {open && createPortal(
        <Drawer open onClose={close} title={strings.common.notifications}>
          <div ref={content} tabIndex={-1} onKeyDown={(event) => { if (event.key === 'Escape') close(); }}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-soft text-sm">{unread} unread</p>
              {unread > 0 && <Button variant="light" size="sm" onClick={() => setError(markNotificationsRead(user))}>Mark all as read</Button>}
            </div>
            {error && <p role="alert" className="text-danger mb-3 text-sm">{error}</p>}
            {entries.length === 0 ? <p className="text-soft text-sm">No notifications yet.</p> : (
              <ul className="divide-card-line divide-y">
                {entries.map((entry) => (
                  <li key={entry.id}>
                    <button type="button" onClick={() => openEntry(entry)}
                      className="hover:bg-raised w-full rounded-tile px-3 py-3 text-left">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        {!entry.readAt && <><span aria-hidden="true" className="bg-accent size-2 rounded-full" /><span className="sr-only">Unread</span></>}
                        {entry.title}
                      </span>
                      <span className="text-soft mt-1 block break-words text-sm">{entry.message}</span>
                      <time dateTime={entry.createdAt} className="text-soft mt-1 block text-xs">{formatDateTime(entry.createdAt)}</time>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Drawer>, document.body,
      )}
    </>
  );
}
