import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import AdminSystemHealth from './SystemHealth';
import AdminAuditLog from './AuditLog';
import { RoleProvider } from '@/auth/RoleContext';
import { services } from '@/mock';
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

describe('System health', () => {
  it('lists every service with a state chip', () => {
    renderPage(<AdminSystemHealth />);
    expect(screen.getAllByTestId('service-row')).toHaveLength(services.length);
  });

  it('draws a 24-hour uptime bar for every service', () => {
    const { container } = renderPage(<AdminSystemHealth />);
    expect(container.querySelectorAll('[aria-label="24 hour uptime"]')).toHaveLength(services.length);
    expect(container.querySelectorAll('[aria-label="24 hour uptime"]')[0].children).toHaveLength(24);
  });

  it('flags a feed that has not updated inside its window', () => {
    renderPage(<AdminSystemHealth />);
    expect(screen.getAllByText(strings.admin.cached).length).toBeGreaterThan(0);
  });

  it('shows the fallback text for a stale feed', () => {
    renderPage(<AdminSystemHealth />);
    expect(screen.getByText(/Last cloud-free value/)).toBeInTheDocument();
  });
});

describe('Audit log', () => {
  it('filters entries by category', async () => {
    renderPage(<AdminAuditLog />);
    const before = bodyRows().length;
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'consent');
    expect(bodyRows().length).toBeLessThanOrEqual(before);
    Array.from(bodyRows()).forEach((row) => expect(row.textContent).toContain('consent'));
  });

  it('filters entries by actor', async () => {
    renderPage(<AdminAuditLog />);
    await userEvent.selectOptions(screen.getByLabelText('Who'), 'Danidu Herath');
    Array.from(bodyRows()).forEach((row) => expect(row.textContent).toContain('Danidu Herath'));
  });

  it('expands a row to show its detail', async () => {
    renderPage(<AdminAuditLog />);
    expect(screen.queryByTestId('audit-detail')).toBeNull();
    await userEvent.click(bodyRows()[0].querySelectorAll('td')[2]);
    expect(screen.getByTestId('audit-detail')).toBeInTheDocument();
  });
});
