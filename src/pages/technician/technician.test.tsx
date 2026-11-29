import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import TechnicianDeviceDetail from './DeviceDetail';
import TechnicianDevices from './Devices';
import TechnicianOverview from './Overview';
import ActivateDevice from './ActivateDevice';
import { RoleProvider } from '@/auth/RoleContext';
import { devices, landById, userById } from '@/mock';
import { strings } from '@/strings';
import type { Role } from '@/types';

function renderAt(path: string, routePath: string, ui: React.ReactElement, role: Role = 'technician') {
  return render(
    <RoleProvider initialRole={role}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={routePath} element={ui} />
        </Routes>
      </MemoryRouter>
    </RoleProvider>,
  );
}

const activated = devices.find((d) => d.lifecycle === 'activated' && d.readings.length > 0)!;

describe('Device detail', () => {
  it('shows the farmer and the land when a device is opened', () => {
    renderAt(`/technician/devices/${activated.id}`, '/technician/devices/:id', <TechnicianDeviceDetail />);
    expect(screen.getByText(userById(activated.farmerId)!.name)).toBeInTheDocument();
    expect(screen.getByText(landById(activated.landId)!.name)).toBeInTheDocument();
  });

  it('shows battery history for a device that has reported', () => {
    renderAt(`/technician/devices/${activated.id}`, '/technician/devices/:id', <TechnicianDeviceDetail />);
    expect(screen.getByTestId('battery-history')).toBeInTheDocument();
  });

  it('shows a no-readings state instead of charts for a device that never reported', () => {
    renderAt('/technician/devices/dev-never-reported', '/technician/devices/:id', <TechnicianDeviceDetail />);
    expect(screen.getByText(strings.technician.noReadings)).toBeInTheDocument();
    expect(screen.queryByTestId('battery-history')).toBeNull();
  });

  it('shows not found for a device id that does not exist', () => {
    renderAt('/technician/devices/nope', '/technician/devices/:id', <TechnicianDeviceDetail />);
    expect(screen.getByText(strings.notFound.title)).toBeInTheDocument();
  });
});

describe('Devices list', () => {
  it('shows an empty state when the technician has installed nothing', () => {
    // user-officer-1 has installed no devices, so the list is empty for them.
    renderAt('/technician/devices', '/technician/devices', <TechnicianDevices />, 'officer');
    expect(screen.getByText(strings.technician.devicesEmpty)).toBeInTheDocument();
  });

  it('lists devices for a technician who has installed some', () => {
    renderAt('/technician/devices', '/technician/devices', <TechnicianDevices />);
    expect(screen.queryByText(strings.technician.devicesEmpty)).toBeNull();
    expect(screen.getAllByRole('rowgroup')[1].querySelectorAll('tr').length).toBeGreaterThan(0);
  });
});

describe('Technician overview', () => {
  it('leads with the devices that need attention', () => {
    renderAt('/technician', '/technician', <TechnicianOverview />);
    expect(screen.getByText(strings.technician.attention)).toBeInTheDocument();
  });
});

describe('Activate device', () => {
  it('rejects a serial that is not in inventory', async () => {
    renderAt('/technician/activate', '/technician/activate', <ActivateDevice />);
    await userEvent.type(screen.getByLabelText(strings.common.serial), 'UNKNOWN-123');
    expect(screen.getByText(strings.technician.serialNotFound)).toBeInTheDocument();
  });

  it('rejects a serial that exists but is already activated', async () => {
    renderAt('/technician/activate', '/technician/activate', <ActivateDevice />);
    await userEvent.type(screen.getByLabelText(strings.common.serial), activated.serial);
    expect(screen.getByText(strings.technician.serialNotInStock)).toBeInTheDocument();
  });

  it('accepts a serial that is in stock', async () => {
    const stock = devices.find((d) => d.lifecycle === 'in-stock')!;
    renderAt('/technician/activate', '/technician/activate', <ActivateDevice />);
    await userEvent.type(screen.getByLabelText(strings.common.serial), stock.serial);
    expect(screen.getByText(strings.technician.serialOk)).toBeInTheDocument();
  });

  it('requires a farmer and a land before activation can be confirmed', async () => {
    const stock = devices.find((d) => d.lifecycle === 'in-stock')!;
    renderAt('/technician/activate', '/technician/activate', <ActivateDevice />);
    const confirm = () => screen.getByRole('button', { name: strings.technician.activateConfirm });

    expect(confirm()).toBeDisabled();
    await userEvent.type(screen.getByLabelText(strings.common.serial), stock.serial);
    expect(confirm()).toBeDisabled();

    const farmerSelect = screen.getByLabelText(strings.technician.stepFarmer) as HTMLSelectElement;
    await userEvent.selectOptions(farmerSelect, farmerSelect.options[1].value);
    expect(confirm()).toBeDisabled();

    const landSelect = screen.getByLabelText(strings.technician.stepLand) as HTMLSelectElement;
    await userEvent.selectOptions(landSelect, landSelect.options[1].value);
    expect(confirm()).toBeEnabled();
  });
});
