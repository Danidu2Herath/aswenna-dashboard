import { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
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
  const [collapsed, setCollapsed] = useState(false);

  // Decided during render, never in an effect: an effect fires after paint, so a
  // forbidden page — and any farmer identity on it — would be on screen for a frame.
  if (!canAccess(role, pathname)) return <Navigate to={indexPathFor(role)} replace />;

  return (
    <div className="bg-bg text-text relative isolate flex min-h-screen overflow-hidden">
      {/* Brand watermark: sits behind everything, bleeds off the bottom-right corner. */}
      <img
        src="/watermark.png"
        alt=""
        aria-hidden
        className="watermark pointer-events-none fixed top-1/2 -right-24 -z-10 size-[860px] -translate-y-1/2 select-none"
      />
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
