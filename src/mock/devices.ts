import type { Device, DeviceLifecycle, DeviceType, Reading } from '@/types';
import { lands } from './lands';
import { daysAgo, makeRng, range, round } from './rng';

const rng = makeRng(1337);

const TYPES: DeviceType[] = ['soil-node', 'weather-station', 'handheld-probe', 'gateway'];
const PREFIX: Record<DeviceType, string> = {
  'soil-node': 'SN',
  'weather-station': 'WS',
  'handheld-probe': 'HP',
  gateway: 'GW',
};

/**
 * Readings run oldest to newest and drain towards `battery`, which is the
 * device's current level — so the last point on the chart matches the badge.
 */
function readingsFor(type: DeviceType, battery: number, signal: number, count: number): Reading[] {
  const drainPerReading = 0.6;
  return range(count)
    .map((i) => {
      const stepsBack = count - 1 - i;
      const level = Math.max(0, Math.min(100, battery + stepsBack * drainPerReading));
      const base: Reading = {
        at: daysAgo(count - 1 - i, 6),
        batteryPercent: i === count - 1 ? battery : Math.round(level),
        signalDbm: Math.round(signal + (rng() * 6 - 3)),
      };
      if (type === 'soil-node') {
        base.soilMoisture = round(18 + rng() * 22, 1);
        base.soilTemp = round(24 + rng() * 6, 1);
      } else if (type === 'weather-station') {
        base.rainfallMm = round(rng() < 0.6 ? 0 : rng() * 32, 1);
        base.humidity = round(62 + rng() * 30, 0);
      } else {
        base.soilMoisture = round(20 + rng() * 15, 1);
      }
      return base;
    });
}

const activatedLands = lands.slice(0, 22);

const activated: Device[] = activatedLands.map((land, i) => {
  const type: DeviceType = i % 7 === 0 ? 'weather-station' : i % 11 === 0 ? 'gateway' : 'soil-node';
  // A spread of healthy, low and critical batteries, plus a few silent nodes.
  const battery = i % 9 === 0 ? 8 + (i % 5) : i % 4 === 0 ? 22 + (i % 14) : 58 + (i % 40);
  const signal = -70 - (i % 35);
  const silent = i % 8 === 3;
  return {
    id: `dev-act-${i + 1}`,
    serial: `ASW-${PREFIX[type]}-${2400 + i}`,
    type,
    lifecycle: 'activated' as DeviceLifecycle,
    farmerId: land.farmerId,
    landId: land.id,
    areaId: land.areaId,
    installedById: i % 2 === 0 ? 'user-tech-1' : 'user-tech-2',
    installedAt: daysAgo(40 + (i % 60)),
    batteryPercent: battery,
    signalDbm: signal,
    lastSeen: silent ? daysAgo(4 + (i % 6)) : daysAgo(0, -(i % 10)),
    firmware: `1.${4 + (i % 3)}.2`,
    readings: readingsFor(type, battery, signal, 14),
    maintenanceTasks:
      battery < 20 || silent
        ? [
            {
              id: `mt-${i + 1}`,
              raisedAt: daysAgo(2 + (i % 5)),
              reason: battery < 20 ? 'Battery below 20% — schedule a panel check' : 'No reading received for 4 days',
              resolvedAt: null,
            },
          ]
        : [],
  };
});

// A device registered by an admin but never deployed: no farmer, no land, no readings.
const neverReported: Device = {
  id: 'dev-never-reported',
  serial: 'ASW-SN-2599',
  type: 'soil-node',
  lifecycle: 'activated',
  farmerId: lands[22].farmerId,
  landId: lands[22].id,
  areaId: lands[22].areaId,
  installedById: 'user-tech-1',
  installedAt: daysAgo(2),
  batteryPercent: 100,
  signalDbm: -118,
  lastSeen: null,
  firmware: '1.6.2',
  readings: [],
  maintenanceTasks: [
    {
      id: 'mt-never',
      raisedAt: daysAgo(1),
      reason: 'Installed 2 days ago, no first reading received',
      resolvedAt: null,
    },
  ],
};

const inStock: Device[] = range(12).map((i) => {
  const type = TYPES[i % TYPES.length];
  return {
    id: `dev-stock-${i + 1}`,
    serial: `ASW-${PREFIX[type]}-${2700 + i}`,
    type,
    lifecycle: 'in-stock' as DeviceLifecycle,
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
});

const faulty: Device[] = range(5).map((i) => {
  const land = lands[25 + i];
  const type = TYPES[i % 2];
  return {
    id: `dev-faulty-${i + 1}`,
    serial: `ASW-${PREFIX[type]}-${2800 + i}`,
    type,
    lifecycle: 'faulty' as DeviceLifecycle,
    farmerId: land.farmerId,
    landId: land.id,
    areaId: land.areaId,
    installedById: 'user-tech-2',
    installedAt: daysAgo(120 + i * 5),
    batteryPercent: 4 + i,
    signalDbm: -112 - i,
    lastSeen: daysAgo(11 + i * 3),
    firmware: '1.3.0',
    readings: readingsFor(type, 4 + i, -108, 6),
    maintenanceTasks: [
      {
        id: `mt-f-${i + 1}`,
        raisedAt: daysAgo(10 + i),
        reason: 'Moisture probe reading out of range — replace sensor head',
        resolvedAt: null,
      },
    ],
  };
});

const retired: Device[] = range(4).map((i) => {
  const type = TYPES[(i + 2) % TYPES.length];
  return {
    id: `dev-retired-${i + 1}`,
    serial: `ASW-${PREFIX[type]}-${2200 + i}`,
    type,
    lifecycle: 'retired' as DeviceLifecycle,
    farmerId: null,
    landId: null,
    areaId: null,
    installedById: 'user-tech-1',
    installedAt: daysAgo(300 + i * 10),
    batteryPercent: 0,
    signalDbm: 0,
    lastSeen: daysAgo(95 + i * 7),
    firmware: '1.1.0',
    readings: [],
    maintenanceTasks: [],
  };
});

export const devices: Device[] = [...activated, neverReported, ...inStock, ...faulty, ...retired];

export const deviceById = (id: string | null) => devices.find((d) => d.id === id) ?? null;
export const devicesForFarmer = (farmerId: string) => devices.filter((d) => d.farmerId === farmerId);
