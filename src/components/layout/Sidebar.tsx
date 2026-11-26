import { NavLink } from 'react-router';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useRole } from '@/auth/RoleContext';
import { navFor } from '@/auth/nav';
import { Avatar } from '@/components/ui/Avatar';
import { strings } from '@/strings';
import { cn } from '@/lib/cn';

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const { user, role } = useRole();
  const groups = navFor(role);

  return (
    <aside
      className={cn(
        'bg-surface border-card-line sticky top-0 flex h-screen shrink-0 flex-col border-r transition-[width] duration-300',
        collapsed ? 'w-[72px]' : 'w-[260px]',
      )}
    >
      <div className={cn('flex items-center gap-2 px-4 py-5', collapsed && 'justify-center px-2')}>
        {collapsed ? (
          <img src="/logo-icon.png" alt={strings.brand.name} className="size-9" />
        ) : (
          <>
            <img
              src="/logo-horizontal.png"
              alt={strings.brand.name}
              className="h-9 w-auto dark:hidden"
            />
            <img
              src="/logo-horizontal-white.png"
              alt={strings.brand.name}
              className="hidden h-9 w-auto dark:block"
            />
          </>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {groups.map((group, gi) => (
          <div key={gi} className="mb-5">
            {group.label && !collapsed && (
              <p className="text-tertiary mb-2 px-3 text-[11px] font-semibold tracking-[0.08em] uppercase">
                {group.label}
              </p>
            )}
            <ul className="flex flex-col gap-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-pill px-3 py-2.5 text-sm transition-colors duration-200',
                        collapsed && 'justify-center px-0',
                        isActive
                          ? 'bg-accent font-medium text-white'
                          : 'text-soft hover:bg-raised hover:text-text',
                      )
                    }
                  >
                    <item.icon className="size-[18px] shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-card-line border-t p-3">
        <button
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="text-soft hover:text-text mb-2 flex w-full items-center gap-3 rounded-pill px-3 py-2 text-sm"
        >
          {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
          {!collapsed && <span>Collapse</span>}
        </button>
        <div className={cn('flex items-center gap-3 px-1 py-1', collapsed && 'justify-center px-0')}>
          <Avatar name={user.name} />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="text-soft truncate text-xs">{strings.roles[role]}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
