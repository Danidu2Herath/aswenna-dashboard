import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppShell } from './AppShell';
import { RoleProvider } from '@/auth/RoleContext';

/**
 * The guard must decide during render, not in an effect. An effect fires after
 * paint, so a forbidden page would be on screen — with a real farmer's name and
 * phone on it — for a frame before the redirect lands. Testing Library flushes
 * effects before assertions, so asserting on the DOM afterwards cannot see that
 * flash. This records whether the forbidden page rendered at all.
 */
let forbiddenRendered = false;

function ForbiddenPage() {
  forbiddenRendered = true;
  return <span>Chandra Dissanayake · +94 71 100 1000</span>;
}

function renderAs(role: 'admin' | 'technician' | 'officer', path: string) {
  return render(
    <RoleProvider initialRole={role}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/officer" element={<span>officer home</span>} />
            <Route path="/technician/farmers/:id" element={<ForbiddenPage />} />
            <Route path="/admin/consent" element={<ForbiddenPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </RoleProvider>,
  );
}

describe('access guard', () => {
  beforeEach(() => {
    localStorage.clear();
    forbiddenRendered = false;
  });

  it('never renders a technician page for an officer, not even for one frame', () => {
    renderAs('officer', '/technician/farmers/user-farmer-5');
    expect(forbiddenRendered).toBe(false);
    expect(screen.queryByText(/Chandra Dissanayake/)).toBeNull();
  });

  it('never renders an admin page for an officer, not even for one frame', () => {
    renderAs('officer', '/admin/consent');
    expect(forbiddenRendered).toBe(false);
  });

  it('still renders the role’s own pages', () => {
    renderAs('officer', '/officer');
    expect(screen.getByText('officer home')).toBeInTheDocument();
  });
});
