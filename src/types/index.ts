export type Role = 'admin' | 'technician' | 'officer' | 'farmer';
export type AccountStatus = 'active' | 'deactivated';
export type DeviceType = 'soil-node' | 'weather-station' | 'handheld-probe' | 'gateway';
export type DeviceLifecycle = 'in-stock' | 'activated' | 'faulty' | 'retired';
export type Crop = 'paddy' | 'chilli' | 'big-onion' | 'tomato';
export type ServiceState = 'up' | 'degraded' | 'down';
export type Tier = 0 | 1 | 2;
export type SoilSource = 'measured' | 'estimated' | 'reported';
export type ReviewStatus = 'pending' | 'confirmed' | 'changed' | 'rejected' | 'photo-requested';
export type GrowthStage =
  | 'land-prep'
  | 'sowing'
  | 'vegetative'
  | 'flowering'
  | 'fruiting'
  | 'maturity'
  | 'harvest';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: Role;
  status: AccountStatus;
  areaId: string | null;
  organisation: string | null;
  consentGiven: boolean;
  consentUpdatedAt: string | null;
  joinedAt: string;
  lastActiveAt: string | null;
  tier: Tier;
}

export interface Area {
  id: string;
  name: string;
  district: string;
  organisation: string;
  officerId: string | null;
  technicianIds: string[];
}

export interface Land {
  id: string;
  name: string;
  farmerId: string;
  areaId: string;
  hectares: number;
  agroEcologicalRegion: string;
  soilGroup: string;
  soilSource: SoilSource;
  waterSource: string;
  phValue: number | null;
}

export interface Cultivation {
  id: string;
  landId: string;
  crop: Crop;
  plantedOn: string;
  stage: GrowthStage;
  expectedHarvest: string;
  openTasks: number;
  overdueTasks: number;
  cropHealthIndex: number;
  expectedHealthIndex: number;
  lastSatelliteReading: string | null;
}

export interface Reading {
  at: string;
  soilMoisture?: number;
  soilTemp?: number;
  rainfallMm?: number;
  humidity?: number;
  batteryPercent: number;
  signalDbm: number;
}

export interface MaintenanceTask {
  id: string;
  raisedAt: string;
  reason: string;
  resolvedAt: string | null;
}

export interface Device {
  id: string;
  serial: string;
  type: DeviceType;
  lifecycle: DeviceLifecycle;
  farmerId: string | null;
  landId: string | null;
  areaId: string | null;
  installedById: string | null;
  installedAt: string | null;
  batteryPercent: number;
  signalDbm: number;
  lastSeen: string | null;
  firmware: string;
  readings: Reading[];
  maintenanceTasks: MaintenanceTask[];
}

export interface DiagnosisCandidate {
  problem: string;
  confidence: number;
}

export interface Diagnosis {
  id: string;
  landId: string;
  farmerId: string;
  crop: Crop;
  submittedAt: string;
  photoHue: number;
  photoUrl?: string;
  manualReview?: boolean;
  reviewedAt?: string;
  reviewNote?: string;
  predicted: string;
  confidence: number;
  candidates: DiagnosisCandidate[];
  reviewStatus: ReviewStatus;
  reviewedById: string | null;
}

export interface AuditEntry {
  id: string;
  at: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  action: string;
  category: 'auth' | 'account' | 'device' | 'diagnosis' | 'broadcast' | 'consent' | 'system';
  target: string;
  detail: string;
}

export interface ServiceStatus {
  id: string;
  name: string;
  state: ServiceState;
  responseMs: number;
  lastCheck: string;
  uptime24h: ServiceState[];
}

export interface DataFeed {
  id: string;
  name: string;
  source: string;
  lastUpdated: string;
  maxAgeHours: number;
  fallback: string;
}

export interface Broadcast {
  id: string;
  sentAt: string;
  sentById: string;
  /** An area id, or 'all' for a message to every area. */
  areaId: string;
  audience: Role[];
  channel: 'app' | 'sms' | 'both';
  subject: string;
  body: string;
  recipients: number;
  delivered: number;
  failed: number;
  smsSegments: number;
}

export interface PilotKpi {
  id: string;
  label: string;
  value: number;
  target: number;
  unit: string;
  trend: number[];
}

export type CropTemplateStatus = 'draft' | 'pending' | 'changes-requested' | 'approved';

export interface PaddyTaskRule {
  id: string;
  title: string;
  stage: GrowthStage;
  dayOffset: number;
  instructions: string;
  quantityPerAcre?: number;
  unit?: string;
  dependsOn?: string;
}

export interface FarmPlanTask extends PaddyTaskRule {
  dueOn: string;
  totalQuantity?: number;
}

export interface FarmPlan {
  id: string;
  landId: string;
  farmerId: string;
  plotName: string;
  plantedOn: string;
  templateId: string;
  templateVersion: string;
  source: string;
  areaHectares: number;
  tasks: FarmPlanTask[];
}

export interface PilotNotification {
  id: string;
  recipientId: string;
  title: string;
  message: string;
  createdAt: string;
  readAt: string | null;
  href?: string;
}

export interface CropTemplateInput {
  cropName: string;
  version: string;
  source: string;
  stageGuidance: string;
  taskGuidance: string;
  paddyRules?: PaddyTaskRule[];
}

export interface CropTemplate extends CropTemplateInput {
  id: string;
  status: CropTemplateStatus;
  updatedAt: string;
  submittedAt: string | null;
  submittedBy: string | null;
  legacyCounts?: { stages: number; tasks: number };
  review: { reviewer: string; note: string; at: string } | null;
}

export interface ModelVersion {
  version: string;
  releasedAt: string;
  accuracy: number;
  active: boolean;
}
