import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import AdminOverview from './Overview';
import { RoleProvider } from '@/auth/RoleContext';
import { pilotKpis } from '@/mock';
import { strings } from '@/strings';

function renderPage() {
  return render(
    <RoleProvider initialRole="admin">
      <MemoryRouter>
        <AdminOverview />
      </MemoryRouter>
    </RoleProvider>,
  );
}

describe('Admin overview', () => {
  it('shows all four pilot measures', () => {
    renderPage();
    expect(screen.getAllByTestId('pilot-kpi')).toHaveLength(4);
  });

  it('shows each measure against its target from the proposal', () => {
    renderPage();
    [60, 70, 80, 90].forEach((target) =>
      expect(screen.getByText(`${strings.common.target}: ${target}%`)).toBeInTheDocument(),
    );
  });

  it('marks the sensor-readings measure as behind target', () => {
    renderPage();
    const readings = pilotKpis.find((k) => k.id === 'kpi-readings')!;
    expect(readings.value).toBeLessThan(readings.target * 0.9);
    expect(screen.getAllByText(strings.admin.missed).length).toBeGreaterThan(0);
  });

  it('shows the platform stat strip', () => {
    renderPage();
    expect(screen.getByText(strings.admin.totalFarmers)).toBeInTheDocument();
    expect(screen.getByText(strings.admin.devicesOnline)).toBeInTheDocument();
  });
});
