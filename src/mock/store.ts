import { useSyncExternalStore } from 'react';
import { isPaddy, schedulePaddyTasks, validatePaddyRules } from '@/lib/farmPlan';
import type {
  Area,
  AuditEntry,
  Broadcast,
  CropTemplate,
  CropTemplateInput,
  Device,
  DeviceType,
  Diagnosis,
  FarmPlan,
  PilotNotification,
  ReviewStatus,
  Role,
  User,
} from '@/types';
import { areas } from './areas';
import { cultivations, lands } from './lands';
import { devices } from './devices';
import { diagnoses } from './diagnoses';
import { auditEntries, broadcasts, cropTemplates } from './system';
import { farmersOnly, users } from './users';
import { farmPlans, pilotNotifications, savePilotState } from './pilotState';

/**
 * The prototype has no backend, so the fixtures are mutable module state.
 * Actions edit the exported arrays in place (every page already imports them)
 * and bump a version so subscribed pages re-render. A page that is not
 * subscribed picks the change up the next time it mounts.
 */
let version = 0;
const listeners = new Set<() => void>();

function emit() {
  version += 1;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStore(): number {
  return useSyncExternalStore(subscribe, () => version);
}

type Actor = Pick<User, 'id' | 'name' | 'role'>;

function log(actor: Actor, action: string, category: AuditEntry['category'], target: string, detail: string) {
  auditEntries.unshift({
    id: `audit-${Date.now()}-${auditEntries.length}`,
    at: new Date().toISOString(),
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action,
    category,
    target,
    detail,
  });
}

// ───────────────────────────── users ─────────────────────────────

export interface UserInput {
  name: string;
  phone: string;
  email: string | null;
  role: Role;
  areaId: string | null;
  organisation: string | null;
}

export function addUser(input: UserInput, actor: Actor): User {
  const sameRole = users.filter((u) => u.role === input.role);
  const next =
    sameRole.reduce((max, u) => Math.max(max, Number(u.id.split('-').pop()) || 0), 0) + 1;
  const user: User = {
    id: `user-${input.role}-${next}`,
    ...input,
    status: 'active',
    // Staff consent is part of employment; a farmer decides for themselves in the app.
    consentGiven: input.role !== 'farmer',
    consentUpdatedAt: null,
    joinedAt: new Date().toISOString(),
    lastActiveAt: null,
    tier: 0,
  };
  users.push(user);
  if (user.role === 'farmer') farmersOnly.push(user);
  log(actor, 'Created account', 'account', user.id, `${user.name} added as ${input.role}`);
  emit();
  return user;
}

export function updateUser(id: string, patch: Partial<UserInput>, actor: Actor) {
  const user = users.find((u) => u.id === id);
  if (!user) return;
  Object.assign(user, patch);
  log(actor, 'Edited account', 'account', id, `${user.name} updated`);
  emit();
}

export function setUserStatus(id: string, status: User['status'], actor: Actor) {
  const user = users.find((u) => u.id === id);
  if (!user) return;
  user.status = status;
  log(actor, status === 'active' ? 'Reactivated account' : 'Deactivated account', 'account', id, user.name);
  emit();
}

export type FarmerContact = Pick<UserInput, 'name' | 'phone' | 'email'>;

export function technicianAreas(actor: Actor): Area[] {
  return actor.role === 'technician' ? areas.filter((area) => area.technicianIds.includes(actor.id)) : [];
}

export function canManageFarmer(actor: Actor, farmer: User): boolean {
  return actor.role === 'technician' && farmer.role === 'farmer' && (
    technicianAreas(actor).some((area) => area.id === farmer.areaId) ||
    devices.some((device) => device.farmerId === farmer.id && device.installedById === actor.id)
  );
}

function validFarmerContact(input: FarmerContact, id?: string) {
  const digits = (phone: string) => phone.replace(/\D/g, '').replace(/^(?:0094|94|0)(?=\d{9}$)/, '');
  const phone = input.phone.trim();
  if (!input.name.trim()) return 'Enter the farmer’s name.';
  if (!/^\+?[\d\s()-]+$/.test(phone) || digits(phone).length < 9 || digits(phone).length > 15) {
    return 'Enter a valid phone number, for example +94 77 123 4567.';
  }
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return 'Enter a valid email address.';
  if (farmersOnly.some((farmer) => farmer.id !== id && digits(farmer.phone) === digits(phone))) {
    return 'That phone number is already registered to a farmer.';
  }
  return null;
}

export function addTechnicianFarmer(input: FarmerContact, areaId: string, actor: Actor) {
  const area = technicianAreas(actor).find((entry) => entry.id === areaId);
  if (!area) return 'Choose an area assigned to you.';
  const error = validFarmerContact(input);
  if (error) return error;
  addUser({ ...input, role: 'farmer', areaId: area.id, organisation: area.organisation }, actor);
  return null;
}

export function updateTechnicianFarmer(id: string, input: FarmerContact, actor: Actor) {
  const farmer = farmersOnly.find((entry) => entry.id === id);
  if (!farmer || !canManageFarmer(actor, farmer)) return 'This farmer account is outside your assignments.';
  const error = validFarmerContact(input, id);
  if (error) return error;
  updateUser(id, { name: input.name, phone: input.phone, email: input.email }, actor);
  return null;
}

export function setTechnicianFarmerStatus(id: string, status: User['status'], actor: Actor) {
  const farmer = farmersOnly.find((entry) => entry.id === id);
  if (!farmer || !canManageFarmer(actor, farmer)) return 'This farmer account is outside your assignments.';
  if (farmer.status !== status) setUserStatus(id, status, actor);
  return null;
}

export function removeUser(id: string, actor: Actor) {
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return;
  const [user] = users.splice(index, 1);

  const farmerIndex = farmersOnly.findIndex((u) => u.id === id);
  if (farmerIndex !== -1) farmersOnly.splice(farmerIndex, 1);

  areas.forEach((a) => {
    if (a.officerId === id) a.officerId = null;
    a.technicianIds = a.technicianIds.filter((t) => t !== id);
  });

  if (user.role === 'farmer') {
    // Their plots, plans and diagnoses go with them; devices return to stock.
    const landIds = new Set(lands.filter((l) => l.farmerId === id).map((l) => l.id));
    for (let i = lands.length - 1; i >= 0; i--) if (landIds.has(lands[i].id)) lands.splice(i, 1);
    for (let i = cultivations.length - 1; i >= 0; i--) {
      if (landIds.has(cultivations[i].landId)) cultivations.splice(i, 1);
    }
    for (let i = diagnoses.length - 1; i >= 0; i--) {
      if (diagnoses[i].farmerId === id) diagnoses.splice(i, 1);
    }
    devices
      .filter((d) => d.farmerId === id)
      .forEach((d) => {
        d.lifecycle = 'in-stock';
        d.farmerId = null;
        d.landId = null;
        d.areaId = null;
        d.installedAt = null;
      });
  } else {
    devices.forEach((d) => {
      if (d.installedById === id) d.installedById = null;
    });
  }

  log(actor, 'Removed account', 'account', id, `${user.name} (${user.role}) permanently removed`);
  emit();
}

// ───────────────────────────── devices ─────────────────────────────

const PREFIX: Record<DeviceType, string> = {
  'soil-node': 'SN',
  'weather-station': 'WS',
  'handheld-probe': 'HP',
  gateway: 'GW',
};

export const serialPrefix = (type: DeviceType) => `ASW-${PREFIX[type]}-`;

export function registerDevices(type: DeviceType, serials: string[], actor: Actor) {
  const existing = new Set(devices.map((d) => d.serial.toUpperCase()));
  const added: Device[] = [];
  const duplicates: string[] = [];

  serials
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .forEach((serial) => {
      if (existing.has(serial)) {
        duplicates.push(serial);
        return;
      }
      existing.add(serial);
      const device: Device = {
        id: `dev-new-${Date.now()}-${added.length}`,
        serial,
        type,
        lifecycle: 'in-stock',
        farmerId: null,
        landId: null,
        areaId: null,
        installedById: null,
        installedAt: null,
        batteryPercent: 100,
        signalDbm: 0,
        lastSeen: null,
        firmware: '1.6.2',
        readings: [],
        maintenanceTasks: [],
      };
      devices.push(device);
      added.push(device);
    });

  if (added.length > 0) {
    log(actor, 'Registered device', 'device', added[0].serial, `${added.length} ${type} added to inventory as in stock`);
    emit();
  }
  return { added, duplicates };
}

export function markDeviceFaulty(id: string, reason: string, actor: Actor) {
  const device = devices.find((d) => d.id === id);
  if (!device) return;
  device.lifecycle = 'faulty';
  device.maintenanceTasks.unshift({
    id: `mt-${Date.now()}`,
    raisedAt: new Date().toISOString(),
    reason,
    resolvedAt: null,
  });
  log(actor, 'Marked device faulty', 'device', device.serial, reason);
  emit();
}

/** Swap a failed device for one from stock: the replacement takes over the plot. */
export function replaceDevice(oldId: string, newId: string, actor: Actor) {
  const old = devices.find((d) => d.id === oldId);
  const next = devices.find((d) => d.id === newId);
  if (!old || !next || next.lifecycle !== 'in-stock') return;

  next.lifecycle = 'activated';
  next.farmerId = old.farmerId;
  next.landId = old.landId;
  next.areaId = old.areaId;
  next.installedById = actor.id;
  next.installedAt = new Date().toISOString();

  old.lifecycle = 'retired';
  old.farmerId = null;
  old.landId = null;
  old.areaId = null;
  old.maintenanceTasks.forEach((t) => {
    if (!t.resolvedAt) t.resolvedAt = new Date().toISOString();
  });

  log(actor, 'Replaced device', 'device', old.serial, `Replaced by ${next.serial}`);
  emit();
}

// ───────────────────────────── areas ─────────────────────────────

export interface AreaInput {
  name: string;
  district: string;
  organisation: string;
  officerId: string | null;
  technicianIds: string[];
}

export function addArea(input: AreaInput, actor: Actor): Area {
  const area: Area = { id: `area-${Date.now()}`, ...input };
  areas.push(area);
  log(actor, 'Created area', 'system', area.name, `${input.district} district`);
  emit();
  return area;
}

export function updateArea(id: string, patch: Partial<AreaInput>, actor: Actor) {
  const area = areas.find((a) => a.id === id);
  if (!area) return;
  Object.assign(area, patch);
  log(actor, 'Edited area', 'system', area.name, 'Details or assignments changed');
  emit();
}

// ───────────────────────────── broadcasts ─────────────────────────────

export function recipientsFor(audience: Role[], areaId: string): User[] {
  return users.filter(
    (u) =>
      u.status === 'active' &&
      audience.includes(u.role) &&
      (areaId === 'all' || u.areaId === areaId),
  );
}

export interface BroadcastInput {
  areaId: string;
  audience: Role[];
  channel: Broadcast['channel'];
  subject: string;
  body: string;
}

export function sendBroadcast(input: BroadcastInput, actor: Actor): Broadcast {
  const recipients = recipientsFor(input.audience, input.areaId).length;
  const broadcast: Broadcast = {
    id: `bc-${Date.now()}`,
    sentAt: new Date().toISOString(),
    sentById: actor.id,
    ...input,
    recipients,
    delivered: recipients,
    failed: 0,
    smsSegments: input.channel === 'app' ? 0 : recipients * Math.max(1, Math.ceil(input.body.length / 160)),
  };
  broadcasts.unshift(broadcast);
  log(actor, 'Sent broadcast', 'broadcast', input.areaId, `${recipients} recipients: ${input.subject}`);
  emit();
  return broadcast;
}

// ───────────────────────────── diagnoses ─────────────────────────────

export function reviewDiagnosis(
  id: string,
  status: Exclude<ReviewStatus, 'pending'>,
  actor: Actor,
  corrected?: string,
  note = '',
): string | null {
  const diagnosis = diagnoses.find((entry) => entry.id === id);
  const officer = users.find((entry) => entry.id === actor.id && entry.role === 'officer' && entry.status === 'active');
  const plot = lands.find((entry) => entry.id === diagnosis?.landId);
  if (actor.role !== 'officer' || !officer || !diagnosis || !plot || !officer.areaId || plot.areaId !== officer.areaId) {
    return 'This diagnosis is outside your assigned area.';
  }
  if (diagnosis.reviewStatus !== 'pending') return 'This diagnosis has already been reviewed.';
  const feedback = note.trim();
  const correction = corrected?.trim();
  if ((status === 'changed' && !correction) || (status === 'rejected' && !feedback)) {
    return status === 'changed' ? 'Enter the corrected diagnosis.' : 'Explain why the diagnosis was rejected.';
  }
  if (status === 'confirmed' && diagnosis.manualReview) return 'Enter a diagnosis before resolving a manual review.';
  const reviewedAt = new Date().toISOString();
  const updated = {
    ...diagnosis,
    reviewStatus: status,
    reviewedById: actor.id,
    reviewedAt,
    reviewNote: feedback,
    predicted: status === 'changed' ? correction! : diagnosis.predicted,
  };
  const outcome = {
    confirmed: { title: 'Diagnosis confirmed', message: `An extension officer confirmed ${updated.predicted}.` },
    changed: { title: 'Diagnosis updated', message: `An extension officer identified ${updated.predicted}.` },
    rejected: { title: 'Diagnosis not confirmed', message: 'The extension officer could not confirm this diagnosis.' },
    'photo-requested': { title: 'Another crop photo requested', message: 'Please submit a clearer crop photo so your officer can finish reviewing it.' },
  }[status];
  const notice = notification(diagnosis.farmerId, outcome.title,
    feedback ? `${outcome.message} ${feedback}` : outcome.message, '/farmer/plan');
  const error = savePilotState({
    diagnoses: diagnoses.map((entry) => entry.id === id ? updated : entry),
    notifications: [notice, ...pilotNotifications],
  });
  if (error) return error;
  Object.assign(diagnosis, updated);
  pilotNotifications.unshift(notice);
  log(actor, 'Reviewed diagnosis', 'diagnosis', id, correction ? `Changed to ${correction}` : status);
  emit();
  return null;
}

export function submitPilotDiagnosis(landId: string, photo: string, actor: Actor): string | null {
  if (actor.role !== 'farmer' || !farmPlans.some((plan) => plan.landId === landId && plan.farmerId === actor.id)) {
    return 'Choose one of your paddy plots.';
  }
  const plot = lands.find((entry) => entry.id === landId && entry.farmerId === actor.id);
  const officerId = areas.find((entry) => entry.id === plot?.areaId)?.officerId;
  const officer = users.find((entry) => entry.id === officerId && entry.role === 'officer' &&
    entry.status === 'active' && entry.areaId === plot?.areaId);
  if (!plot || !officer) return 'No extension officer is assigned to this plot.';
  if (photo.length > 700_000 || !/^data:image\/(?:jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(photo)) {
    return 'Choose a JPEG, PNG, or WebP photo under 500 KB.';
  }
  if (diagnoses.some((entry) => entry.landId === landId && entry.manualReview && entry.reviewStatus === 'pending')) {
    return 'This plot already has a photo awaiting officer review.';
  }
  const diagnosis: Diagnosis = {
    id: `diag-pilot-${crypto.randomUUID()}`, landId, farmerId: actor.id, crop: 'paddy',
    submittedAt: new Date().toISOString(), photoHue: 0, photoUrl: photo, manualReview: true,
    predicted: 'Manual photo review', confidence: 0, candidates: [], reviewStatus: 'pending', reviewedById: null,
  };
  const notice = notification(officer.id, 'New paddy photo to review', 'A farmer in your area submitted a crop photo.', `/officer/review/${diagnosis.id}`);
  const error = savePilotState({ diagnoses: [...diagnoses, diagnosis], notifications: [notice, ...pilotNotifications] });
  if (error) return error;
  diagnoses.push(diagnosis);
  pilotNotifications.unshift(notice);
  emit();
  return null;
}

// ─────────────────────────── crop templates ───────────────────────────

export function saveCropTemplate(id: string | null, input: CropTemplateInput, submit: boolean, actor: Actor) {
  if (actor.role !== 'admin') return 'Only an admin can save a crop template.';
  const existing = id ? cropTemplates.find((template) => template.id === id) : null;
  if (id && (!existing || (existing.status !== 'draft' && existing.status !== 'changes-requested'))) {
    return 'This version is locked. Start a new version to make changes.';
  }

  const clean = {
    cropName: input.cropName.trim(),
    version: input.version.trim(),
    source: input.source.trim(),
    stageGuidance: input.stageGuidance.trim(),
    taskGuidance: input.taskGuidance.trim(),
    paddyRules: input.paddyRules?.map((rule) => ({ ...rule })),
  };
  if (!clean.cropName || !clean.version) return 'Enter a crop name and version.';
  if (submit && (!clean.source || !clean.stageGuidance || !clean.taskGuidance)) {
    return 'Enter the source guide, growth stages, and task instructions before submitting for review.';
  }
  if (submit && isPaddy(clean)) {
    const error = validatePaddyRules(clean.paddyRules ?? []);
    if (error) return error;
  }
  if (cropTemplates.some((template) =>
    template.id !== id &&
    template.cropName.toLowerCase() === clean.cropName.toLowerCase() &&
    template.version.toLowerCase() === clean.version.toLowerCase(),
  )) return 'This crop already has that version. Enter a different version.';

  const now = new Date().toISOString();
  const template: CropTemplate = {
    id: existing?.id ?? `tpl-${crypto.randomUUID()}`,
    ...clean,
    status: submit ? 'pending' : (existing?.status ?? 'draft'),
    updatedAt: now,
    submittedAt: submit ? now : (existing?.submittedAt ?? null),
    submittedBy: submit ? actor.name : (existing?.submittedBy ?? null),
    review: existing?.review ?? null,
  };
  const notices = submit ? users.filter((entry) => entry.role === 'officer' && entry.status === 'active')
    .map((officer) => notification(officer.id, 'Crop template ready for review',
      `${template.cropName} v${template.version} was submitted for review.`, '/officer/crop-templates')) : [];
  const error = savePilotState({
    templates: existing ? cropTemplates.map((entry) => entry.id === existing.id ? template : entry) : [...cropTemplates, template],
    notifications: [...notices, ...pilotNotifications],
  });
  if (error) return error;
  if (existing) Object.assign(existing, template);
  else cropTemplates.push(template);
  pilotNotifications.unshift(...notices);

  log(actor, submit ? 'Submitted crop template' : 'Saved crop template', 'system', template.id,
    `${template.cropName} v${template.version}`);
  emit();
  return null;
}

export function reviewCropTemplate(
  id: string,
  decision: 'approved' | 'changes-requested',
  note: string,
  actor: Actor,
) {
  if (actor.role !== 'officer') return 'Only an extension officer can review crop templates.';
  const template = cropTemplates.find((entry) => entry.id === id);
  if (!template || template.status !== 'pending') return 'This version is no longer awaiting review.';
  const feedback = note.trim();
  if (decision === 'changes-requested' && !feedback) return 'Describe what the admin needs to change.';
  if (decision === 'approved' && (!template.source || !template.stageGuidance || !template.taskGuidance)) {
    return 'The source guide, growth stages, and task instructions are required for approval.';
  }
  if (decision === 'approved' && isPaddy(template)) {
    const error = validatePaddyRules(template.paddyRules ?? []);
    if (error) return error;
  }
  const now = new Date().toISOString();
  const updated = { ...template, status: decision, review: { reviewer: actor.name, note: feedback, at: now }, updatedAt: now };
  const submitter = users.find((entry) => entry.role === 'admin' && entry.name === template.submittedBy);
  const notices = submitter ? [notification(submitter.id,
    decision === 'approved' ? 'Crop template approved' : 'Crop template changes requested',
    `${template.cropName} v${template.version}`, '/admin/crops')] : [];
  const error = savePilotState({
    templates: cropTemplates.map((entry) => entry.id === id ? updated : entry),
    notifications: [...notices, ...pilotNotifications],
  });
  if (error) return error;
  Object.assign(template, updated);
  pilotNotifications.unshift(...notices);
  log(actor, decision === 'approved' ? 'Approved crop template' : 'Requested crop template changes',
    'system', template.id, `${template.cropName} v${template.version}`);
  emit();
  return null;
}


// ───────────────────────────── pilot ─────────────────────────────

function notification(recipientId: string, title: string, message: string, href?: string): PilotNotification {
  return { id: crypto.randomUUID(), recipientId, title, message, href, createdAt: new Date().toISOString(), readAt: null };
}

export function notificationsFor(actor: Actor): PilotNotification[] {
  return pilotNotifications.filter((entry) => entry.recipientId === actor.id);
}

export function markNotificationsRead(actor: Actor, id?: string): string | null {
  const unread = notificationsFor(actor).filter((entry) => !entry.readAt && (!id || entry.id === id));
  if (!unread.length) return null;
  const ids = new Set(unread.map((entry) => entry.id));
  const readAt = new Date().toISOString();
  const updated = pilotNotifications.map((entry) => ids.has(entry.id) ? { ...entry, readAt } : entry);
  const error = savePilotState({ notifications: updated });
  if (error) return error;
  for (const entry of unread) entry.readAt = readAt;
  emit();
  return null;
}

export function farmPlansFor(actor: Actor): FarmPlan[] {
  if (actor.role === 'admin') return [...farmPlans];
  return actor.role === 'farmer' ? farmPlans.filter((plan) => plan.farmerId === actor.id) : [];
}

export function generatePilotFarmPlan(templateId: string, landId: string, plantedOn: string, actor: Actor): string | null {
  if (actor.role !== 'admin') return 'Only an admin can generate a pilot plan.';
  const template = cropTemplates.find((entry) => entry.id === templateId);
  if (!template || template.status !== 'approved' || !isPaddy(template) || !template.source || !template.review) {
    return 'Choose an officer-approved paddy template.';
  }
  const land = lands.find((entry) => entry.id === landId);
  if (!land || !farmersOnly.some((farmer) => farmer.id === land.farmerId && farmer.status === 'active')) {
    return 'Choose a plot with an active farmer account.';
  }
  if (farmPlans.some((plan) => plan.landId === landId && plan.plantedOn === plantedOn)) {
    return 'This plot already has a paddy plan for that planting date.';
  }
  const scheduled = schedulePaddyTasks(template.paddyRules ?? [], plantedOn, land.hectares);
  if (!scheduled.tasks) return scheduled.error;
  const plan: FarmPlan = {
    id: crypto.randomUUID(), landId, farmerId: land.farmerId, plotName: land.name, plantedOn,
    templateId, templateVersion: template.version, source: template.source, areaHectares: land.hectares,
    tasks: scheduled.tasks,
  };
  const notice = notification(land.farmerId, 'Paddy farm plan ready',
    `Your dated plan for ${land.name} is available.`, '/farmer/plan');
  const error = savePilotState({ plans: [plan, ...farmPlans], notifications: [notice, ...pilotNotifications] });
  if (error) return error;
  farmPlans.unshift(plan);
  pilotNotifications.unshift(notice);
  log(actor, 'Generated paddy plan', 'system', plan.id, `Template v${template.version}`);
  emit();
  return null;
}
