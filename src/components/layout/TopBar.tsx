import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Bell, ChevronDown, LogOut, UserCog } from 'lucide-react';
import { useRole } from '@/auth/RoleContext';
import { indexPathFor } from '@/auth/nav';
import { Avatar } from '@/components/ui/Avatar';
import { SearchInput } from '@/components/data/SearchInput';
import { ThemeToggle } from './ThemeToggle';
import { strings } from '@/strings';
import type { Role } from '@/types';

const ROLES: Array<Exclude<Role, 'farmer'>> = ['admin', 'technician', 'officer'];

export function TopBar({ title }: { title: string }) {
  const { user, role, setRole, signOut } = useRole();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  function switchRole(next: Role) {
    setRole(next);
    setOpen(false);
    navigate(indexPathFor(next));
  }

  return (
    <header className="glass-header sticky top-0 z-30 flex items-center gap-4 border-b px-6 py-3.5">
      <h2 className="font-heading flex-1 truncate text-base font-semibold">{title}</h2>

      <SearchInput value={query} onChange={setQuery} className="hidden w-56 lg:block" />
      <ThemeToggle />

      <button
        aria-label={strings.common.notifications}
        className="border-card-line text-soft hover:text-text relative grid size-9 place-items-center rounded-full border transition-colors duration-200"
      >
        <Bell className="size-4" />
        <span className="bg-danger absolute top-2 right-2 size-1.5 rounded-full" />
      </button>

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
