import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import TechnicianFarmers from './technician/Farmers';
import TechnicianDeviceDetail from './technician/DeviceDetail';
import OfficerDiagnosisReview from './officer/DiagnosisReview';
import { RoleProvider } from '@/auth/RoleContext';
import { deviceById, devices, diagnoses, users } from '@/mock';
import { needsReview, DEFAULT_THRESHOLD } from '@/lib/diagnosis';
import { strings } from '@/strings';
import type { Role } from '@/types';

function renderAt(role: Role, path: string, routePath: string, ui: React.ReactElement) {
  return render(
    <RoleProvider initialRole={role}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={routePath} element={ui} />
          <Route path="*" element={<p>elsewhere</p>} />
        </Routes>
      </MemoryRouter>
    </RoleProvider>,
  );
}

describe('Technician actions', () => {
  it('adds a farmer from the Add farmer button', async () => {
    renderAt('technician', '/technician/farmers', '/technician/farmers', <TechnicianFarmers />);
    await userEvent.click(screen.getByRole('button', { name: strings.technician.addFarmer }));
    const dialog = screen.getByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText('Full name'), 'Field Added Farmer');
    await userEvent.type(within(dialog).getByLabelText('Phone'), '+94 77 000 1234');
    await userEvent.click(within(dialog).getByRole('button', { name: strings.technician.addFarmer }));

    const farmer = users.find((u) => u.name === 'Field Added Farmer');
    expect(farmer?.role).toBe('farmer');
    expect(farmer?.consentGiven).toBe(false);
  });

  it('marks a device faulty with a reason', async () => {
    const target = devices.find((d) => d.lifecycle === 'activated')!;
    renderAt('technician', `/technician/devices/${target.id}`, '/technician/devices/:id', <TechnicianDeviceDetail />);
    await userEvent.click(screen.getByRole('button', { name: strings.technician.markFaulty }));
    const dialog = screen.getByRole('dialog');
    const confirm = within(dialog).getByRole('button', { name: strings.technician.markFaulty });
    expect(confirm).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText('What is wrong?'), 'Cracked casing');
    await userEvent.click(confirm);

    expect(deviceById(target.id)?.lifecycle).toBe('faulty');
    expect(deviceById(target.id)?.maintenanceTasks[0].reason).toBe('Cracked casing');
  });

  it('replaces a device with one from stock', async () => {
    const old = devices.find((d) => d.lifecycle === 'activated' && d.type === 'soil-node')!;
    const stock = devices.find((d) => d.lifecycle === 'in-stock' && d.type === 'soil-node')!;
    const landId = old.landId;
    renderAt('technician', `/technician/devices/${old.id}`, '/technician/devices/:id', <TechnicianDeviceDetail />);
    await userEvent.click(screen.getByRole('button', { name: strings.technician.replace }));
    const dialog = screen.getByRole('dialog');
    await userEvent.selectOptions(within(dialog).getByLabelText('Replacement from stock'), stock.id);
    await userEvent.click(within(dialog).getByRole('button', { name: strings.technician.replace }));

    expect(deviceById(old.id)?.lifecycle).toBe('retired');
    expect(deviceById(stock.id)?.lifecycle).toBe('activated');
    expect(deviceById(stock.id)?.landId).toBe(landId);
  });
});

describe('Officer diagnosis review', () => {
  it('records a confirmed diagnosis and takes it off the queue', async () => {
    renderAt('officer', '/officer/review', '/officer/review', <OfficerDiagnosisReview />);
    await userEvent.click(screen.getByRole('button', { name: strings.officer.confirmDiagnosis }));
    expect(diagnoses.some((d) => d.reviewStatus === 'confirmed' && d.reviewedById === 'user-officer-1')).toBe(true);
  });

  it('lets the officer choose a different diagnosis', async () => {
    renderAt('officer', '/officer/review', '/officer/review', <OfficerDiagnosisReview />);
    await userEvent.click(screen.getByRole('button', { name: strings.officer.changeDiagnosis }));
    const dialog = screen.getByRole('dialog');
    const select = within(dialog).getByLabelText('Correct diagnosis') as HTMLSelectElement;
    const pick = select.options[select.options.length - 1].value;
    await userEvent.selectOptions(select, pick);
    await userEvent.click(within(dialog).getByRole('button', { name: strings.common.confirm }));
    expect(
      diagnoses.some((d) => d.reviewStatus === 'changed' && d.reviewedById === 'user-officer-1' && d.predicted === pick),
    ).toBe(true);
  });

  it('requests another photo', async () => {
    renderAt('officer', '/officer/review', '/officer/review', <OfficerDiagnosisReview />);
    const before = diagnoses.filter((d) => d.reviewStatus === 'pending' && needsReview(d, DEFAULT_THRESHOLD)).length;
    if (before === 0) return;
    await userEvent.click(screen.getByRole('button', { name: strings.officer.requestPhoto }));
    expect(diagnoses.some((d) => d.reviewStatus === 'photo-requested')).toBe(true);
  });
});
