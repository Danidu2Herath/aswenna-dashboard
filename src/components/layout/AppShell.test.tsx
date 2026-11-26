import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppShell } from './AppShell';
import { RoleProvider, useRole } from '@/auth/RoleContext';
import { strings } from '@/strings';
import type { Role } from '@/types';

function LocationProbe() {
  const { pathname } = useLocation();
  return <span data-testid="pathname">{pathname}</span>;
}

/** Changes role without navigating, so only the shell's own guard can redirect. */
function RoleSwitcherProbe() {
  const { setRole } = useRole();
  const { pathname } = useLocation();
  return (
    <>
      <span data-testid="pathname">{pathname}</span>
      <button onClick={() => setRole('officer')}>become officer</button>
    </>
  );
}

function renderShell(role: Role, initialPath: string) {
  return render(
    <RoleProvider initialRole={role}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/admin" element={<LocationProbe />} />
            <Route path="/admin/audit" element={<RoleSwitcherProbe />} />
            <Route path="/officer" element={<LocationProbe />} />
            <Route path="/officer/review" element={<LocationProbe />} />
            <Route path="/technician" element={<LocationProbe />} />
            <Route path="*" element={<span>{strings.notFound.title}</span>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </RoleProvider>,
  );
}

describe('AppShell', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('renders only the signed-in role’s nav items', () => {
    renderShell('officer', '/officer');
    expect(screen.getByRole('link', { name: strings.nav.review })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: strings.nav.audit })).toBeNull();
    expect(screen.queryByRole('link', { name: strings.nav.users })).toBeNull();
  });

  it('gives the admin the admin-only nav items', () => {
    renderShell('admin', '/admin');
    expect(screen.getByRole('link', { name: strings.nav.audit })).toBeInTheDocument();
  });

  it('toggles the theme from the top bar', async () => {
    renderShell('admin', '/admin');
    await userEvent.click(screen.getByRole('button', { name: strings.common.theme }));
    expect(document.documentElement).toHaveClass('dark');
  });

  it('redirects to the new role’s overview when the role changes on a route it cannot see', async () => {
    renderShell('admin', '/admin/audit');
    expect(screen.getByTestId('pathname')).toHaveTextContent('/admin/audit');

    await userEvent.click(screen.getByRole('button', { name: /account menu/i }));
    await userEvent.click(screen.getByRole('button', { name: strings.roles.officer }));

    await waitFor(() => expect(screen.getByTestId('pathname')).toHaveTextContent('/officer'));
  });

  it('redirects when the role changes without any navigation of its own', async () => {
    renderShell('admin', '/admin/audit');
    expect(screen.getByTestId('pathname')).toHaveTextContent('/admin/audit');

    await userEvent.click(screen.getByRole('button', { name: 'become officer' }));

    await waitFor(() => expect(screen.getByTestId('pathname')).toHaveTextContent('/officer'));
  });

  it('shows the not-found page for an unknown route', () => {
    renderShell('admin', '/admin/nope');
    expect(screen.getByText(strings.notFound.title)).toBeInTheDocument();
  });

  it('collapses and expands the sidebar', async () => {
    renderShell('admin', '/admin');
    await userEvent.click(screen.getByRole('button', { name: /collapse sidebar/i }));
    expect(screen.getByRole('button', { name: /expand sidebar/i })).toBeInTheDocument();
  });
});
