import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import AdminUsers from './Users';
import AdminDeviceInventory from './DeviceInventory';
import AdminAreas from './Areas';
import AdminBroadcasts from './Broadcasts';
import { RoleProvider } from '@/auth/RoleContext';
import { areas, broadcasts, devices, users } from '@/mock';
import { strings } from '@/strings';

function renderPage(ui: React.ReactElement) {
  return render(
    <RoleProvider initialRole="admin">
      <MemoryRouter>{ui}</MemoryRouter>
    </RoleProvider>,
  );
}

// Modals open above drawers, so the newest dialog is the last one in the DOM.
const dialog = () => screen.getAllByRole('dialog').at(-1)!;

async function openUser(name: string) {
  await userEvent.clear(screen.getByPlaceholderText('Search…'));
  await userEvent.type(screen.getByPlaceholderText('Search…'), name);
  await userEvent.click(screen.getByText(name));
}

async function fillUser(name: string, phone: string, email = '') {
  await userEvent.type(screen.getByLabelText('Full name'), name);
  await userEvent.type(screen.getByLabelText('Phone'), phone);
  if (email) await userEvent.type(screen.getByLabelText('Email'), email);
}

describe('Admin users management', () => {
  it('adds a user from the Add user button', async () => {
    renderPage(<AdminUsers />);
    await userEvent.click(screen.getByRole('button', { name: strings.admin.addUser }));
    await fillUser('Test Technician', '+94 77 555 0101', 'tt@veyra.lk');
    await userEvent.selectOptions(within(dialog()).getByLabelText(strings.common.role), 'technician');
    await userEvent.click(within(dialog()).getByRole('button', { name: strings.admin.addUser }));

    const added = users.find((u) => u.name === 'Test Technician');
    expect(added?.role).toBe('technician');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('refuses to add a user with missing details', async () => {
    renderPage(<AdminUsers />);
    const before = users.length;
    await userEvent.click(screen.getByRole('button', { name: strings.admin.addUser }));
    await userEvent.click(within(dialog()).getByRole('button', { name: strings.admin.addUser }));
    expect(screen.getByText('Enter a name')).toBeInTheDocument();
    expect(users).toHaveLength(before);
  });

  it('edits a user', async () => {
    renderPage(<AdminUsers />);
    await openUser('Methum Jayawardena');
    await userEvent.click(screen.getByRole('button', { name: strings.admin.editUser }));
    const name = screen.getByLabelText('Full name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Methum J. Renamed');
    await userEvent.click(within(dialog()).getByRole('button', { name: strings.common.save }));
    expect(users.find((u) => u.id === 'user-admin-2')?.name).toBe('Methum J. Renamed');
    expect(screen.getAllByText('Methum J. Renamed').length).toBeGreaterThan(0);
  });

  it('deactivates and reactivates a user', async () => {
    renderPage(<AdminUsers />);
    await openUser('Methum J. Renamed');
    await userEvent.click(screen.getByRole('button', { name: strings.common.deactivate }));
    expect(users.find((u) => u.id === 'user-admin-2')?.status).toBe('deactivated');
    await userEvent.click(screen.getByRole('button', { name: strings.common.reactivate }));
    expect(users.find((u) => u.id === 'user-admin-2')?.status).toBe('active');
  });

  it('removes a user only after confirmation', async () => {
    renderPage(<AdminUsers />);
    await openUser('Test Technician');
    await userEvent.click(screen.getByRole('button', { name: strings.admin.removeUser }));
    await userEvent.click(within(dialog()).getByRole('button', { name: strings.common.cancel }));
    expect(users.some((u) => u.name === 'Test Technician')).toBe(true);

    await userEvent.click(screen.getByRole('button', { name: strings.admin.removeUser }));
    await userEvent.click(within(dialog()).getByRole('button', { name: strings.admin.removeUser }));
    expect(users.some((u) => u.name === 'Test Technician')).toBe(false);
  });
});

describe('Admin device inventory', () => {
  it('registers devices with the chosen type', async () => {
    renderPage(<AdminDeviceInventory />);
    await userEvent.click(screen.getByRole('button', { name: strings.admin.registerDevices }));
    await userEvent.selectOptions(screen.getByLabelText('Device type'), 'gateway');
    await userEvent.type(screen.getByLabelText(strings.common.serial), 'ASW-GW-9001{enter}ASW-GW-9002');
    await userEvent.click(within(dialog()).getByRole('button', { name: strings.common.confirm }));

    const added = devices.filter((d) => d.serial.startsWith('ASW-GW-900'));
    expect(added).toHaveLength(2);
    expect(added.every((d) => d.type === 'gateway' && d.lifecycle === 'in-stock')).toBe(true);
  });

  it('skips serials that already exist', async () => {
    renderPage(<AdminDeviceInventory />);
    const before = devices.length;
    await userEvent.click(screen.getByRole('button', { name: strings.admin.registerDevices }));
    await userEvent.type(screen.getByLabelText(strings.common.serial), 'ASW-GW-9001');
    await userEvent.click(within(dialog()).getByRole('button', { name: strings.common.confirm }));
    expect(devices).toHaveLength(before);
    expect(screen.getByText(/Already in inventory/)).toBeInTheDocument();
  });
});

describe('Admin areas', () => {
  it('combines district, coverage and text search in the area list', async () => {
    renderPage(<AdminAreas />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Officer coverage' }), 'unassigned');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'District' }), 'Badulla');
    expect(screen.getByRole('button', { name: 'Edit Welimada' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit Nochchiyagama' })).not.toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox'), 'no matching area');
    expect(screen.getByText(strings.common.noResults)).toBeInTheDocument();
  });

  it('adds a new area with several technicians', async () => {
    renderPage(<AdminAreas />);
    await userEvent.click(screen.getByRole('button', { name: 'Add area' }));
    await userEvent.type(screen.getByLabelText('Area name'), 'Kekirawa');
    await userEvent.type(within(dialog()).getByLabelText('District'), 'Anuradhapura');
    await userEvent.type(screen.getByLabelText('Farmer organisation'), 'Kekirawa Farmers');
    const techs = within(dialog()).getByRole('group', { name: /Technicians/ });
    const boxes = within(techs).getAllByRole('checkbox');
    await userEvent.click(boxes[0]);
    await userEvent.click(boxes[1]);
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Add area' }));

    const area = areas.find((a) => a.name === 'Kekirawa');
    expect(area?.technicianIds).toHaveLength(2);
  });

  it('adds and removes technicians on an existing area', async () => {
    renderPage(<AdminAreas />);
    const area = areas.find((a) => a.name === 'Dambulla')!;
    const before = [...area.technicianIds];
    const technician = users.find((user) => user.role === 'technician' && user.status === 'active' && !before.includes(user.id))!;
    await userEvent.click(screen.getByRole('button', { name: 'Edit Dambulla' }));
    await userEvent.click(within(dialog()).getByRole('checkbox', { name: technician.name }));
    await userEvent.click(within(dialog()).getByRole('button', { name: strings.common.save }));
    expect(area.technicianIds).toContain(technician.id);

    await userEvent.click(screen.getByRole('button', { name: 'Edit Dambulla' }));
    await userEvent.click(within(dialog()).getByRole('checkbox', { name: technician.name }));
    await userEvent.click(within(dialog()).getByRole('button', { name: strings.common.save }));
    expect(area.technicianIds).toEqual(before);
  });

  it('edits an area', async () => {
    renderPage(<AdminAreas />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit Welimada' }));
    const district = within(dialog()).getByLabelText('District');
    await userEvent.clear(district);
    await userEvent.type(district, 'Badulla North');
    await userEvent.click(within(dialog()).getByRole('button', { name: strings.common.save }));
    expect(areas.find((a) => a.name === 'Welimada')?.district).toBe('Badulla North');
  });

  it('shows every farmer in an area and their details', async () => {
    renderPage(<AdminAreas />);
    // Nochchiyagama is the first area row.
    await userEvent.click(screen.getAllByRole('button', { name: /View farmers/ })[0]);
    const farmer = users.find((u) => u.role === 'farmer' && u.areaId === 'area-anuradhapura')!;
    await userEvent.click(within(dialog()).getByText(farmer.name));
    expect(within(dialog()).getByText(farmer.phone)).toBeInTheDocument();
    expect(within(dialog()).getByText(/^Plots \(/)).toBeInTheDocument();
    expect(within(dialog()).getByText(/^Devices \(/)).toBeInTheDocument();
  });
});

describe('Admin broadcasts', () => {
  it('counts recipients by selected audience and sends', async () => {
    renderPage(<AdminBroadcasts />);
    const count = () => Number(screen.getByTestId('recipient-count').textContent!.match(/\d+/)![0]);
    const farmersOnly = count();
    await userEvent.click(screen.getByLabelText('Technicians'));
    expect(count()).toBeGreaterThan(farmersOnly);

    await userEvent.type(screen.getByLabelText('Subject'), 'Maintenance window');
    await userEvent.type(screen.getByLabelText('Message'), 'The platform is down tonight.');
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(broadcasts[0].subject).toBe('Maintenance window');
    expect(broadcasts[0].audience.sort()).toEqual(['farmer', 'technician']);
  });

  it('cannot send with nobody selected', async () => {
    renderPage(<AdminBroadcasts />);
    await userEvent.click(screen.getByLabelText('Farmers'));
    await userEvent.type(screen.getByLabelText('Subject'), 'x');
    await userEvent.type(screen.getByLabelText('Message'), 'y');
    expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled();
  });
});
