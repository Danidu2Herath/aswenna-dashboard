import type {
  AuditEntry,
  Broadcast,
  CropTemplate,
  DataFeed,
  ModelVersion,
  PilotKpi,
  Role,
  ServiceState,
  ServiceStatus,
} from '@/types';
import { areas } from './areas';
import { daysAgo, makeRng, range } from './rng';
import { users } from './users';

const rng = makeRng(2026);

function uptime(pattern: 'clean' | 'blip' | 'bad'): ServiceState[] {
  return range(24).map((h) => {
    if (pattern === 'clean') return 'up';
    if (pattern === 'blip') return h === 9 || h === 10 ? 'degraded' : 'up';
    return h > 19 ? 'down' : h > 16 ? 'degraded' : 'up';
  });
}

export const services: ServiceStatus[] = [
  { id: 'api', name: 'API & plan engine', state: 'up', responseMs: 128, lastCheck: daysAgo(0, -0.02), uptime24h: uptime('clean') },
  { id: 'ml', name: 'ML diagnosis service', state: 'degraded', responseMs: 2940, lastCheck: daysAgo(0, -0.03), uptime24h: uptime('blip') },
  { id: 'landing', name: 'Landing page', state: 'up', responseMs: 86, lastCheck: daysAgo(0, -0.01), uptime24h: uptime('clean') },
  { id: 'sms', name: 'SMS gateway', state: 'down', responseMs: 0, lastCheck: daysAgo(0, -0.05), uptime24h: uptime('bad') },
  { id: 'mqtt', name: 'MQTT broker', state: 'up', responseMs: 42, lastCheck: daysAgo(0, -0.02), uptime24h: uptime('clean') },
  { id: 'db', name: 'PostgreSQL + PostGIS', state: 'up', responseMs: 19, lastCheck: daysAgo(0, -0.01), uptime24h: uptime('clean') },
  { id: 'weather', name: 'Open-Meteo forecast feed', state: 'up', responseMs: 310, lastCheck: daysAgo(0, -0.2), uptime24h: uptime('clean') },
  { id: 'satellite', name: 'Copernicus Sentinel-2', state: 'degraded', responseMs: 5120, lastCheck: daysAgo(0, -6), uptime24h: uptime('blip') },
  { id: 'prices', name: 'HARTI market prices', state: 'up', responseMs: 640, lastCheck: daysAgo(0, -3), uptime24h: uptime('clean') },
];

export const dataFeeds: DataFeed[] = [
  { id: 'feed-weather', name: 'Weather forecast', source: 'Open-Meteo', lastUpdated: daysAgo(0, -1), maxAgeHours: 6, fallback: 'Last cached forecast per area, plus village station readings' },
  { id: 'feed-satellite', name: 'Satellite crop health', source: 'Copernicus Sentinel-2', lastUpdated: daysAgo(9), maxAgeHours: 120, fallback: 'Last cloud-free value, shown with its date' },
  { id: 'feed-prices', name: 'Market prices', source: 'HARTI daily report', lastUpdated: daysAgo(0, -3), maxAgeHours: 24, fallback: 'Last available price, shown with its date' },
  { id: 'feed-regions', name: 'Agro-ecological regions', source: 'Department of Agriculture maps', lastUpdated: daysAgo(95), maxAgeHours: 8760, fallback: 'Stored in the database; no live dependency' },
];

export const pilotKpis: PilotKpi[] = [
  { id: 'kpi-active', label: 'Pilot farmers active each week', value: 64, target: 60, unit: '%', trend: [48, 52, 55, 59, 57, 62, 64] },
  { id: 'kpi-tasks', label: 'Tasks checked off on time', value: 66, target: 70, unit: '%', trend: [55, 58, 61, 63, 60, 64, 66] },
  { id: 'kpi-accuracy', label: 'Diagnosis accuracy on field photos', value: 82, target: 80, unit: '%', trend: [71, 74, 76, 78, 79, 81, 82] },
  { id: 'kpi-readings', label: 'Sensor readings received', value: 74, target: 90, unit: '%', trend: [88, 86, 84, 80, 78, 76, 74] },
];

export const modelVersions: ModelVersion[] = [
  { version: 'aswenna-leaf-v4', releasedAt: daysAgo(12), accuracy: 0.82, active: true },
  { version: 'aswenna-leaf-v3', releasedAt: daysAgo(58), accuracy: 0.77, active: false },
  { version: 'aswenna-leaf-v2', releasedAt: daysAgo(104), accuracy: 0.71, active: false },
];

export const cropTemplates: CropTemplate[] = [
  { id: 'tpl-paddy', legacyCounts: { stages: 7, tasks: 42 }, cropName: 'Paddy', version: '2.1', status: 'approved', updatedAt: daysAgo(21),
    submittedAt: null, submittedBy: null, review: { reviewer: 'Gangulie Ranawaka', note: '', at: daysAgo(21) },
    source: '', stageGuidance: '', taskGuidance: '' },
  { id: 'tpl-chilli', legacyCounts: { stages: 6, tasks: 35 }, cropName: 'Chilli', version: '1.4', status: 'approved', updatedAt: daysAgo(34),
    submittedAt: null, submittedBy: null, review: { reviewer: 'Gangulie Ranawaka', note: '', at: daysAgo(34) },
    source: '', stageGuidance: '', taskGuidance: '' },
  { id: 'tpl-big-onion', legacyCounts: { stages: 6, tasks: 31 }, cropName: 'Big onion', version: '1.2', status: 'pending', updatedAt: daysAgo(8),
    submittedAt: daysAgo(8), submittedBy: null, review: null, source: '', stageGuidance: '', taskGuidance: '' },
  { id: 'tpl-tomato', legacyCounts: { stages: 6, tasks: 38 }, cropName: 'Tomato', version: '1.0', status: 'pending', updatedAt: daysAgo(3),
    submittedAt: daysAgo(3), submittedBy: null, review: null, source: '', stageGuidance: '', taskGuidance: '' },
];

export const broadcasts: Broadcast[] = range(15).map((i) => {
  const area = areas[i % areas.length];
  const recipients = 40 + i * 11;
  const failed = i % 4 === 0 ? 3 + (i % 7) : 0;
  const channel = (['app', 'sms', 'both'] as const)[i % 3];
  return {
    id: `bc-${i + 1}`,
    sentAt: daysAgo(i * 3, -(i % 8)),
    sentById: i % 2 === 0 ? 'user-officer-1' : 'user-officer-2',
    areaId: area.id,
    audience: ['farmer'] as Role[],
    channel,
    subject: [
      'Heavy rain expected in 48 hours',
      'Blast risk high — inspect paddy now',
      'Fertilizer window moved this week',
      'Big onion prices rising at Dambulla',
      'Dry spell warning for the coming week',
    ][i % 5],
    body: 'Delay the next fertilizer application and inspect the crop after the rain passes. Reply 1 if you have already applied.',
    recipients,
    delivered: recipients - failed,
    failed,
    smsSegments: channel === 'app' ? 0 : recipients * 3,
  };
});

const ACTIONS: Array<Pick<AuditEntry, 'action' | 'category'> & { target: string; detail: string }> = [
  { action: 'Signed in', category: 'auth', target: 'Dashboard', detail: 'Signed in from 112.134.x.x' },
  { action: 'Registered device', category: 'device', target: 'ASW-SN-2712', detail: 'Added to inventory as in stock' },
  { action: 'Activated device', category: 'device', target: 'ASW-SN-2406', detail: 'Linked to Upper paddy plot' },
  { action: 'Reviewed diagnosis', category: 'diagnosis', target: 'diag-7', detail: 'Changed to Bacterial leaf blight' },
  { action: 'Sent broadcast', category: 'broadcast', target: 'Nochchiyagama', detail: '128 farmers, app and SMS' },
  { action: 'Updated consent', category: 'consent', target: 'user-farmer-10', detail: 'Farmer withdrew data-sharing consent' },
  { action: 'Deactivated account', category: 'account', target: 'user-tech-3', detail: 'Left the organisation' },
  { action: 'Changed confidence threshold', category: 'system', target: 'aswenna-leaf-v4', detail: '0.65 to 0.70' },
  { action: 'Created account', category: 'account', target: 'user-farmer-28', detail: 'Created in the field by a technician' },
];

const actors = users.filter((u) => u.role !== 'farmer');

export const auditEntries: AuditEntry[] = range(60).map((i) => {
  const actor = actors[i % actors.length];
  const a = ACTIONS[i % ACTIONS.length];
  return {
    id: `audit-${i + 1}`,
    at: daysAgo(Math.floor(i / 2), -(i % 11)),
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: a.action,
    category: a.category,
    target: a.target,
    detail: a.detail,
  };
});

export const registrationTrend = range(12).map((i) => ({
  month: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'][i],
  farmers: Math.round(6 + i * 2.4 + rng() * 4),
  devices: Math.round(2 + i * 1.1 + rng() * 3),
}));
