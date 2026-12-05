import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { RoleProvider } from '@/auth/RoleContext';
import { PageSearch } from '@/components/layout/PageSearch';
import { canManageFarmer, cropTemplates, farmersOnly, saveCropTemplate, setTechnicianFarmerStatus, users } from '@/mock';
import { strings } from '@/strings';
import type { Role } from '@/types';
import AdminCropTemplates from './admin/CropTemplates';
import OfficerCropTemplateReview from './officer/CropTemplateReview';
import OfficerFarmers from './officer/Farmers';
import TechnicianFarmerDetail from './technician/FarmerDetail';

function renderPage(role: Role, path: string, routePath: string, page: React.ReactElement) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <RoleProvider initialRole={role}>
        <Routes>
          <Route path={routePath} element={page} />
        </Routes>
      </RoleProvider>
    </MemoryRouter>,
  );
}

const adminPage = () => renderPage('admin', '/admin/crops', '/admin/crops', <AdminCropTemplates />);
const officerPage = () => renderPage(
  'officer', '/officer/crop-templates', '/officer/crop-templates', <OfficerCropTemplateReview />,
);
const findDialog = () => within(screen.getByRole('dialog'));

afterEach(() => {
  const index = cropTemplates.findIndex((template) => template.cropName === 'Test mung bean');
  if (index !== -1) cropTemplates.splice(index, 1);
});

describe('Crop template review', () => {
  it('sends an admin version for review, returns feedback, and locks the approved version', async () => {
    const user = userEvent.setup();
    adminPage();
    await user.click(screen.getByRole('button', { name: 'Add template' }));
    await user.type(findDialog().getByLabelText('Crop name'), 'Test mung bean');
    await user.type(findDialog().getByLabelText('Version'), '1.0');
    await user.click(findDialog().getByRole('button', { name: 'Submit for review' }));
    expect(findDialog().getByRole('alert')).toHaveTextContent('source guide');
    await user.type(findDialog().getByLabelText('Source guide'), 'Test source guide, edition 1');
    await user.type(findDialog().getByLabelText('Growth stages and timing'), 'Emergence: confirm in field');
    await user.type(findDialog().getByLabelText('Tasks, dependencies and quantities'), 'Inspect the plot after emergence');
    await user.click(findDialog().getByRole('button', { name: 'Submit for review' }));
    const entry = cropTemplates.find((template) => template.cropName === 'Test mung bean')!;
    expect(entry).toMatchObject({ status: 'pending', submittedBy: 'Danidu Herath' });

    cleanup();
    officerPage();
    await user.type(screen.getByRole('searchbox'), 'mung bean');
    await user.click(screen.getByRole('button', { name: 'Review Test mung bean v1.0' }));
    await user.click(findDialog().getByRole('button', { name: 'Request changes' }));
    expect(findDialog().getByRole('alert')).toHaveTextContent('what the admin needs to change');
    await user.type(findDialog().getByLabelText('Review notes'), 'Clarify the inspection rule.');
    await user.click(findDialog().getByRole('button', { name: 'Request changes' }));
    expect(entry.status).toBe('changes-requested');

    cleanup();
    adminPage();
    await user.click(screen.getByRole('button', { name: 'Open Test mung bean v1.0' }));
    expect(findDialog().getByText('Clarify the inspection rule.')).toBeInTheDocument();
    await user.click(findDialog().getByRole('button', { name: 'Edit template' }));
    await user.type(findDialog().getByLabelText('Tasks, dependencies and quantities'), '. Record the inspection result.');
    await user.click(findDialog().getByRole('button', { name: 'Submit for review' }));

    cleanup();
    officerPage();
    await user.click(screen.getByRole('button', { name: 'Review Test mung bean v1.0' }));
    await user.click(findDialog().getByRole('button', { name: 'Approve version' }));
    expect(entry).toMatchObject({ status: 'approved', review: { reviewer: 'Gangulie Ranawaka' } });
    expect(saveCropTemplate(entry.id, entry, false, users[0])).toMatch(/locked/);
  });
});

describe('Technician farmer accounts', () => {
  const technician = users.find((entry) => entry.id === 'user-tech-1')!;

  it('edits contact details and changes status without changing farmer consent', async () => {
    const user = userEvent.setup();
    const farmer = farmersOnly.find((entry) => canManageFarmer(technician, entry) && entry.status === 'active')!;
    const original = { ...farmer };
    try {
      renderPage('technician', `/technician/farmers/${farmer.id}`, '/technician/farmers/:id', <TechnicianFarmerDetail />);
      await user.click(screen.getByRole('button', { name: 'Edit account' }));
      await user.clear(findDialog().getByLabelText('Full name'));
      await user.type(findDialog().getByLabelText('Full name'), 'Updated field contact');
      await user.click(findDialog().getByRole('button', { name: strings.common.save }));
      expect(farmer.name).toBe('Updated field contact');
      await user.click(screen.getByRole('button', { name: 'Deactivate account' }));
      await user.click(findDialog().getByRole('button', { name: 'Deactivate account' }));
      expect(farmer.status).toBe('deactivated');
      await user.click(screen.getByRole('button', { name: 'Reactivate account' }));
      await user.click(findDialog().getByRole('button', { name: 'Reactivate account' }));
      expect(farmer.status).toBe('active');
      expect(farmer.consentGiven).toBe(original.consentGiven);
    } finally {
      Object.assign(farmer, original);
    }
  });

  it('blocks direct access and status updates outside technician assignments', () => {
    const farmer = farmersOnly.find((entry) => !canManageFarmer(technician, entry))!;
    const before = farmer.status;
    renderPage('technician', `/technician/farmers/${farmer.id}`, '/technician/farmers/:id', <TechnicianFarmerDetail />);
    expect(screen.getByText(strings.notFound.title)).toBeInTheDocument();
    expect(setTechnicianFarmerStatus(farmer.id, 'deactivated', technician)).toMatch(/outside/);
    expect(farmer.status).toBe(before);
  });
});

describe('Dashboard search', () => {
  it('finds officer pages and omits admin pages', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<PageSearch role="officer" />} />
          <Route path="/officer/crop-templates" element={<h1>Review destination</h1>} />
        </Routes>
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('button', { name: 'Find a page' }));
    const search = screen.getByRole('searchbox', { name: 'Find a dashboard page' });
    await user.type(search, 'device inventory');
    expect(screen.getByText('No pages match your search.')).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, 'crop review{Enter}');
    expect(screen.getByRole('heading', { name: 'Review destination' })).toBeInTheDocument();
  });

  it('cannot find a non-consenting farmer by their hidden name', async () => {
    const user = userEvent.setup();
    const officer = users.find((entry) => entry.id === 'user-officer-1')!;
    const farmer = farmersOnly.find((entry) => entry.areaId === officer.areaId && !entry.consentGiven)!;
    renderPage('officer', '/officer/farmers', '/officer/farmers', <OfficerFarmers />);
    await user.type(screen.getByRole('searchbox'), farmer.name);
    expect(screen.getByText(strings.common.noResults)).toBeInTheDocument();
  });
});
