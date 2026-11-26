import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useRole } from '@/auth/RoleContext';
import { canAccess, indexPathFor, navFor } from '@/auth/nav';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

function titleFor(role: ReturnType<typeof useRole>['role'], pathname: string): string {
  const items = navFor(role).flatMap((g) => g.items);
  const exact = items.find((i) => i.to === pathname);
  if (exact) return exact.label;
  const prefix = items
    .filter((i) => i.to !== `/${role}` && pathname.startsWith(i.to))
    .sort((a, b) => b.to.length - a.to.length)[0];
  return prefix?.label ?? items[0].label;
}

export function AppShell() {
  const { role } = useRole();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  // A role switch can leave the browser on a route the new role cannot see.
  useEffect(() => {
    if (!canAccess(role, pathname)) navigate(indexPathFor(role), { replace: true });
  }, [role, pathname, navigate]);

  return (
    <div className="bg-bg text-text flex min-h-screen">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title={titleFor(role, pathname)} />
        <main className="mx-auto w-full max-w-[1520px] flex-1 px-[22px] py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
