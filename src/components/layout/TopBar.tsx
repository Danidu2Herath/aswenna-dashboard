import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ChevronDown, LogOut, UserCog } from 'lucide-react';
import { useRole } from '@/auth/RoleContext';
import { indexPathFor } from '@/auth/nav';
import { Avatar } from '@/components/ui/Avatar';
import { PageSearch } from './PageSearch';
import { farmersOnly, useStore } from '@/mock';
import { NotificationPane } from './NotificationPane';
import { ThemeToggle } from './ThemeToggle';
import { strings } from '@/strings';
import type { Role } from '@/types';

const ROLES: Array<Exclude<Role, 'farmer'>> = ['admin', 'technician', 'officer'];

export function TopBar({ title }: { title: string }) {
  const { user, role, setRole, signOut, previewFarmer } = useRole();
  useStore();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  function switchRole(next: Role) {
    setRole(next);
    setOpen(false);
    navigate(indexPathFor(next));
  }

  return (
    <header className="glass-header sticky top-0 z-30 flex items-center gap-4 border-b px-6 py-3.5">
      <h2 className="font-heading flex-1 truncate text-base font-semibold">{title}</h2>

      <PageSearch key={role} role={role} />
      <ThemeToggle />

      <NotificationPane key={user.id} />

      <div className="relative">
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Account menu"
          aria-expanded={open}
          className="flex items-center gap-2"
        >
          <Avatar name={user.name} size="sm" />
          <ChevronDown className="text-soft size-4" />
        </button>

        {open && (
          <div className="bg-surface border-card-line absolute right-0 z-40 mt-2 w-64 rounded-panel border p-2 shadow-float">
            <div className="px-3 py-2">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="text-soft truncate text-xs">{user.email}</p>
            </div>

            <div className="border-card-line mt-1 border-t pt-2">
              <p className="text-tertiary px-3 pb-1 text-[11px] font-semibold tracking-[0.08em] uppercase">
                {strings.demo.roleSwitch}
              </p>
              {ROLES.map((r) => (
                <button
                  key={r}
                  onClick={() => switchRole(r)}
                  aria-current={r === role ? 'true' : undefined}
                  className={
                    r === role
                      ? 'bg-accent/10 text-accent-text flex w-full items-center gap-2 rounded-tile px-3 py-2 text-sm font-medium'
                      : 'text-soft hover:bg-raised hover:text-text flex w-full items-center gap-2 rounded-tile px-3 py-2 text-sm'
                  }
                >
                  <UserCog className="size-4" />
                  {strings.roles[r]}
                </button>
              ))}
              <label className="text-soft block px-3 py-2 text-xs">
                Farmer preview
                <select aria-label="Farmer preview" value={role === 'farmer' ? user.id : ''}
                  onChange={(event) => {
                    if (!event.target.value) return;
                    previewFarmer(event.target.value);
                    setOpen(false);
                    navigate('/farmer/plan');
                  }}
                  className="bg-bg text-text border-card-line mt-1 w-full rounded-tile border px-2 py-1.5">
                  <option value="">Choose a demo farmer</option>
                  {farmersOnly.filter((farmer) => farmer.status === 'active').map((farmer) =>
                    <option key={farmer.id} value={farmer.id}>{farmer.name}</option>,
                  )}
                </select>
              </label>
              <p className="text-soft px-3 pt-1.5 pb-1 text-[11px]">{strings.demo.note}</p>
            </div>

            <div className="border-card-line mt-1 border-t pt-2">
              <button
                onClick={signOut}
                className="text-soft hover:bg-raised hover:text-text flex w-full items-center gap-2 rounded-tile px-3 py-2 text-sm"
              >
                <LogOut className="size-4" />
                {strings.common.signOut}
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
