import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it } from 'vitest';
import { RoleProvider } from '@/auth/RoleContext';
import { AppRoutes } from '@/routes';
import { cropTemplates, diagnoses, farmPlansFor, generatePilotFarmPlan, lands, notificationsFor, reviewCropTemplate, reviewDiagnosis, saveCropTemplate, submitPilotDiagnosis, users } from '@/mock';
import type { CropTemplateInput } from '@/types';

const admin = users.find((entry) => entry.id === 'user-admin-1')!;
const officer = users.find((entry) => entry.id === 'user-officer-1')!;
const plot = lands.find((entry) => entry.areaId === officer.areaId)!;
const farmer = users.find((entry) => entry.id === plot.farmerId)!;
const outsider = users.find((entry) => entry.role === 'farmer' && entry.id !== farmer.id)!;
const source = 'Test schedule fixture';
const input: CropTemplateInput = {
  cropName: 'Paddy', version: 'qa-pilot', source, stageGuidance: 'Check the actual growth stage.',
  taskGuidance: 'Use visit observations.',
  paddyRules: [
    { id: 'inspect', stage: 'sowing', title: 'Inspect plot', dayOffset: 1, instructions: 'Record observations.' },
    { id: 'review', stage: 'vegetative', title: 'Review plot notes', dayOffset: 4, instructions: 'Bring the plot notes.',
      dependsOn: 'inspect' },
  ],
};

afterEach(() => localStorage.clear());

it('requires officer approval, generates dated tasks, and delivers an officer decision only to the intended farmer', async () => {
  const user = userEvent.setup();
  expect(saveCropTemplate(null, { ...input, paddyRules: [] }, true, admin)).toMatch(/scheduled paddy task/i);
  expect(saveCropTemplate(null, input, true, admin)).toBeNull();
  const template = cropTemplates.find((entry) => entry.version === input.version)!;
  expect(generatePilotFarmPlan(template.id, plot.id, '2027-01-05', admin)).toMatch(/officer-approved/);
  expect(reviewCropTemplate(template.id, 'approved', '', officer)).toBeNull();
  expect(generatePilotFarmPlan(template.id, plot.id, '2027-01-05', admin)).toBeNull();
  expect(generatePilotFarmPlan(template.id, plot.id, '2027-01-05', admin)).toMatch(/already has/);
  expect(farmPlansFor(farmer)[0].tasks.map((item) => item.dueOn)).toEqual(['2027-01-06', '2027-01-09']);
  expect(farmPlansFor(outsider)).toHaveLength(0);

  const photo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+bS0cAAAAASUVORK5CYII=';
  expect(submitPilotDiagnosis(plot.id, photo, outsider)).toMatch(/your paddy plots/);
  expect(submitPilotDiagnosis(plot.id, photo, farmer)).toBeNull();
  const diagnosis = diagnoses.find((entry) => entry.manualReview && entry.landId === plot.id)!;
  expect(notificationsFor(officer).some((entry) => entry.href === `/officer/review/${diagnosis.id}`)).toBe(true);

  localStorage.setItem('aswenna-role', 'officer');
  const officerPage = render(
    <MemoryRouter initialEntries={[`/officer/review/${diagnosis.id}`]}>
      <RoleProvider><AppRoutes /></RoleProvider>
    </MemoryRouter>,
  );
  expect(screen.getByRole('img', { name: 'Submitted crop photo' })).toBeInTheDocument();
  await user.type(screen.getByLabelText('Note to farmer'), 'Please check again during the next field visit.');
  await user.click(screen.getByRole('button', { name: 'Record diagnosis' }));
  const edit = within(screen.getByRole('dialog'));
  await user.type(edit.getByLabelText('Diagnosis'), 'Review outcome recorded');
  await user.click(edit.getByRole('button', { name: 'Confirm' }));
  expect(diagnosis.reviewStatus).toBe('changed');
  expect(reviewDiagnosis(diagnosis.id, 'rejected', officer, undefined, 'Already reviewed')).toMatch(/already been reviewed/);
  expect(notificationsFor(outsider)).toHaveLength(0);
  officerPage.unmount();

  localStorage.setItem('aswenna-role', 'farmer');
  localStorage.setItem('aswenna-pilot-farmer', farmer.id);
  render(<MemoryRouter initialEntries={['/farmer/plan']}><RoleProvider><AppRoutes /></RoleProvider></MemoryRouter>);
  expect(screen.getByText('Inspect plot')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Notifications' }));
  const pane = within(screen.getByRole('dialog', { name: 'Notifications' }));
  expect(pane.getByText('2 unread')).toBeInTheDocument();
  expect(pane.getByText(/Please check again during the next field visit/)).toBeInTheDocument();
  await user.click(pane.getByRole('button', { name: 'Mark all as read' }));
  expect(pane.getByText('0 unread')).toBeInTheDocument();
  const stored = JSON.parse(localStorage.getItem('aswenna-pilot-workflows-v1')!);
  expect(stored.plans[0].templateVersion).toBe(input.version);
  expect(stored.notifications.filter((entry: { recipientId: string }) => entry.recipientId === farmer.id))
    .toEqual(expect.arrayContaining([expect.objectContaining({ readAt: expect.any(String) })]));
});
