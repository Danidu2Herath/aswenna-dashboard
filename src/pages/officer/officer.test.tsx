import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import OfficerFarmers from './Farmers';
import OfficerDiagnosisReview from './DiagnosisReview';
import OfficerAreaDashboard from './AreaDashboard';
import OfficerPlots from './Plots';
import { RoleProvider } from '@/auth/RoleContext';
import { DEFAULT_THRESHOLD } from '@/lib/diagnosis';
import { lands, users } from '@/mock';
import { strings } from '@/strings';

function renderPage(ui: React.ReactElement) {
  return render(
    <RoleProvider initialRole="officer">
      <MemoryRouter>{ui}</MemoryRouter>
    </RoleProvider>,
  );
}

// user-officer-1 covers area-anuradhapura.
const OFFICER_AREA = 'area-anuradhapura';
const withheld = users.find(
  (u) => u.role === 'farmer' && !u.consentGiven && u.areaId === OFFICER_AREA,
)!;

describe('Officer farmers', () => {
  it('never shows the real name of a farmer who has not consented', () => {
    renderPage(<OfficerFarmers />);
    expect(screen.queryByText(withheld.name)).toBeNull();
    expect(screen.getAllByText(strings.officer.consentNotGiven).length).toBeGreaterThan(0);
  });

  it('shows a consent-not-given state rather than blank fields', async () => {
    renderPage(<OfficerFarmers />);
    await userEvent.click(within(screen.getByRole('table')).getAllByText(strings.officer.consentNotGiven)[0]);
    const drawer = screen.getByRole('dialog');
    expect(within(drawer).getByText(strings.officer.consentHint)).toBeInTheDocument();
  });

  it('shows the real name of a farmer who has consented', () => {
    const consented = users.find(
      (u) => u.role === 'farmer' && u.consentGiven && u.areaId === OFFICER_AREA,
    )!;
    renderPage(<OfficerFarmers />);
    expect(screen.getAllByText(consented.name).length).toBeGreaterThan(0);
  });

  it('lists only farmers from the officer’s own area', () => {
    renderPage(<OfficerFarmers />);
    const outsider = users.find(
      (u) => u.role === 'farmer' && u.consentGiven && u.areaId !== OFFICER_AREA,
    )!;
    expect(screen.queryByText(outsider.name)).toBeNull();
  });
});

describe('Officer diagnosis review', () => {
  it('queues only diagnoses below the confidence threshold', () => {
    renderPage(<OfficerDiagnosisReview />);
    const items = screen.getAllByTestId('queue-item');
    expect(items.length).toBeGreaterThan(0);
    items.forEach((el) =>
      expect(Number(el.getAttribute('data-confidence'))).toBeLessThan(DEFAULT_THRESHOLD),
    );
  });

  it('offers confirm, change and request-another-photo', () => {
    renderPage(<OfficerDiagnosisReview />);
    expect(screen.getByRole('button', { name: strings.officer.confirmDiagnosis })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: strings.officer.changeDiagnosis })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: strings.officer.requestPhoto })).toBeInTheDocument();
  });

  it('shows the candidate matches with their confidences', () => {
    renderPage(<OfficerDiagnosisReview />);
    expect(screen.getByText(strings.officer.candidates)).toBeInTheDocument();
  });

  it('confirms a diagnosis and reports that the farmer inbox was updated', async () => {
    renderPage(<OfficerDiagnosisReview />);
    await userEvent.click(screen.getByRole('button', { name: strings.officer.confirmDiagnosis }));
    expect(screen.getByRole('status')).toHaveTextContent(/farmer’s notification inbox/i);
  });
});

describe('Officer area dashboard', () => {
  it('scopes its figures to the officer’s own area', () => {
    renderPage(<OfficerAreaDashboard />);
    const areaFarmers = users.filter((u) => u.role === 'farmer' && u.areaId === OFFICER_AREA);
    expect(screen.getByText(String(areaFarmers.length))).toBeInTheDocument();
  });
});

describe('Officer plots', () => {
  it('filters down to plots that are falling behind', async () => {
    renderPage(<OfficerPlots />);
    const rows = () => screen.getAllByRole('rowgroup')[1].querySelectorAll('tr');
    const before = rows().length;
    await userEvent.selectOptions(screen.getByLabelText(strings.common.status), 'behind');
    expect(rows().length).toBeLessThanOrEqual(before);
    Array.from(rows()).forEach((r) =>
      expect(r.textContent).toContain(strings.officer.fallingBehind),
    );
  });

  it('shows only lands from the officer’s area', () => {
    renderPage(<OfficerPlots />);
    const outsideLand = lands.find((l) => l.areaId !== OFFICER_AREA)!;
    const insideNames = new Set(lands.filter((l) => l.areaId === OFFICER_AREA).map((l) => l.name));
    if (!insideNames.has(outsideLand.name)) {
      expect(screen.queryByText(outsideLand.name)).toBeNull();
    }
  });
});
