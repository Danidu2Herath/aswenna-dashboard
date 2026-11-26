import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import AdminDiagnosisModel from './DiagnosisModel';
import AdminCropTemplates from './CropTemplates';
import AdminBroadcasts from './Broadcasts';
import AdminConsent from './Consent';
import { RoleProvider } from '@/auth/RoleContext';
import { strings } from '@/strings';

function renderPage(ui: React.ReactElement) {
  return render(
    <RoleProvider initialRole="admin">
      <MemoryRouter>{ui}</MemoryRouter>
    </RoleProvider>,
  );
}

describe('Diagnosis model', () => {
  it('recomputes the escalation count when the threshold rises', () => {
    renderPage(<AdminDiagnosisModel />);
    const before = screen.getByTestId('escalated-count').textContent;
    const slider = screen.getByLabelText(strings.admin.threshold) as HTMLInputElement;
    fireChange(slider, '0.95');
    expect(screen.getByTestId('escalated-count').textContent).not.toBe(before);
  });

  it('marks exactly one model version active', () => {
    renderPage(<AdminDiagnosisModel />);
    expect(screen.getAllByText('Active')).toHaveLength(1);
  });
});

function fireChange(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  setter.call(input, value);
  input.dispatchEvent(new Event('change', { bubbles: true }));
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('Crop templates', () => {
  it('marks templates that have not been expert reviewed', () => {
    renderPage(<AdminCropTemplates />);
    expect(screen.getAllByText(strings.admin.awaitingExpert).length).toBeGreaterThan(0);
    expect(screen.getAllByText(strings.admin.reviewed).length).toBeGreaterThan(0);
  });
});

describe('Broadcasts', () => {
  it('shows SMS segment totals and failures', () => {
    renderPage(<AdminBroadcasts />);
    expect(screen.getByText('SMS segments sent')).toBeInTheDocument();
    expect(screen.getByText('Failed deliveries')).toBeInTheDocument();
  });
});

describe('Consent', () => {
  it('lists farmers who have withheld consent', async () => {
    renderPage(<AdminConsent />);
    await userEvent.selectOptions(screen.getByLabelText('Consent'), 'withheld');
    const rows = screen.getAllByRole('rowgroup')[1].querySelectorAll('tr');
    expect(rows.length).toBeGreaterThan(0);
    Array.from(rows).forEach((r) =>
      expect(r.textContent).toContain(strings.officer.consentNotGiven),
    );
  });

  it('shows open export and deletion requests', () => {
    renderPage(<AdminConsent />);
    expect(screen.getAllByText('Data export').length).toBeGreaterThan(0);
    expect(screen.getByText('Deletion')).toBeInTheDocument();
  });
});
