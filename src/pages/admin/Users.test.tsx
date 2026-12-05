import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import AdminUsers from './Users';
import AdminDeviceInventory from './DeviceInventory';
import { RoleProvider } from '@/auth/RoleContext';
import { strings } from '@/strings';

function renderPage(ui: React.ReactElement) {
  return render(
    <RoleProvider initialRole="admin">
      <MemoryRouter>{ui}</MemoryRouter>
    </RoleProvider>,
  );
}

function bodyRows() {
  return screen.getAllByRole('rowgroup')[1].querySelectorAll('tr');
}

describe('Admin users', () => {
  it('filters the list by role', async () => {
    renderPage(<AdminUsers />);
    const before = bodyRows().length;
    await userEvent.selectOptions(screen.getByLabelText(strings.common.role), 'technician');
    expect(bodyRows().length).toBeLessThan(before);
    expect(screen.getAllByText(strings.roles.technician).length).toBeGreaterThan(0);
  });

  it('offers edit, deactivate and remove for another account', async () => {
    renderPage(<AdminUsers />);
    await userEvent.click(screen.getByText('Methum Jayawardena'));
    expect(screen.getByRole('button', { name: strings.admin.editUser })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: strings.common.deactivate })).toBeEnabled();
    expect(screen.getByRole('button', { name: strings.admin.removeUser })).toBeEnabled();
  });

  it('stops an admin deactivating or removing their own account', async () => {
    renderPage(<AdminUsers />);
    await userEvent.click(screen.getByText('Danidu Herath'));
    expect(screen.getByRole('button', { name: strings.common.deactivate })).toBeDisabled();
    expect(screen.getByRole('button', { name: strings.admin.removeUser })).toBeDisabled();
  });

  it('offers reactivate rather than deactivate for a deactivated account', async () => {
    renderPage(<AdminUsers />);
    await userEvent.selectOptions(screen.getByLabelText(strings.common.status), 'deactivated');
    await userEvent.click(bodyRows()[0].querySelector('td')!);
    expect(screen.getByRole('button', { name: strings.common.reactivate })).toBeInTheDocument();
  });
});

describe('Admin device inventory', () => {
  it('shows the assigned farmer only once a device is activated', async () => {
    renderPage(<AdminDeviceInventory />);
    await userEvent.selectOptions(screen.getByLabelText(strings.common.status), 'in-stock');
    const dashes = Array.from(bodyRows()).every((row) =>
      row.querySelectorAll('td')[3].textContent?.includes('—'),
    );
    expect(dashes).toBe(true);
  });

  it('counts every lifecycle state in the stat strip', () => {
    renderPage(<AdminDeviceInventory />);
    [strings.chips.inStock, strings.chips.activated, strings.chips.faulty, strings.chips.retired].forEach(
      (label) => expect(screen.getAllByText(label).length).toBeGreaterThan(0),
    );
  });

  it('keeps the register action disabled until serials are entered', async () => {
    renderPage(<AdminDeviceInventory />);
    await userEvent.click(screen.getByRole('button', { name: strings.admin.registerDevices }));
    expect(screen.getByRole('button', { name: strings.common.confirm })).toBeDisabled();
    await userEvent.type(screen.getByLabelText(strings.common.serial), 'ASW-SN-2801');
    expect(screen.getByRole('button', { name: strings.common.confirm })).toBeEnabled();
  });
});
