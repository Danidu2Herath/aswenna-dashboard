import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { RoleProvider, useRole } from './RoleContext';

function Probe() {
  const { role, setRole } = useRole();
  return (
    <>
      <span data-testid="role">{role}</span>
      <button onClick={() => setRole('officer')}>become officer</button>
    </>
  );
}

describe('RoleProvider', () => {
  beforeEach(() => localStorage.clear());

  it('starts on the given role when nothing is stored', () => {
    render(
      <RoleProvider initialRole="technician">
        <Probe />
      </RoleProvider>,
    );
    expect(screen.getByTestId('role')).toHaveTextContent('technician');
  });

  it('remembers the chosen role across a remount', async () => {
    const { unmount } = render(
      <RoleProvider initialRole="admin">
        <Probe />
      </RoleProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'become officer' }));
    expect(screen.getByTestId('role')).toHaveTextContent('officer');
    unmount();

    render(
      <RoleProvider initialRole="admin">
        <Probe />
      </RoleProvider>,
    );
    expect(screen.getByTestId('role')).toHaveTextContent('officer');
  });

  it('ignores a stored value that is not a staff role', () => {
    localStorage.setItem('aswenna-role', 'farmer');
    render(
      <RoleProvider initialRole="admin">
        <Probe />
      </RoleProvider>,
    );
    expect(screen.getByTestId('role')).toHaveTextContent('admin');
  });
});
