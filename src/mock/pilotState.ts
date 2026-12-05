import type { CropTemplate, Diagnosis, FarmPlan, PilotNotification } from '@/types';
import { diagnoses } from './diagnoses';
import { cropTemplates } from './system';

const STORAGE_KEY = 'aswenna-pilot-workflows-v1';
export const farmPlans: FarmPlan[] = [];
export const pilotNotifications: PilotNotification[] = [];

type Snapshot = {
  templates: CropTemplate[];
  diagnoses: Diagnosis[];
  plans: FarmPlan[];
  notifications: PilotNotification[];
};

try {
  const raw = localStorage.getItem(STORAGE_KEY);
  const snapshot: Snapshot | null = raw ? JSON.parse(raw) : null;
  if (snapshot && Array.isArray(snapshot.templates) && Array.isArray(snapshot.diagnoses) &&
    Array.isArray(snapshot.plans) && Array.isArray(snapshot.notifications)) {
    cropTemplates.splice(0, cropTemplates.length, ...snapshot.templates);
    diagnoses.splice(0, diagnoses.length, ...snapshot.diagnoses);
    farmPlans.push(...snapshot.plans);
    pilotNotifications.push(...snapshot.notifications);
  }
} catch {
  // The demo can still run if browser storage is disabled or the snapshot was corrupt.
}

export function savePilotState(patch: Partial<Snapshot>): string | null {
  try {
    const snapshot: Snapshot = {
      templates: cropTemplates, diagnoses, plans: farmPlans, notifications: pilotNotifications, ...patch,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return null;
  } catch {
    return 'This change could not be saved in this browser. Free some browser storage and try again.';
  }
}
