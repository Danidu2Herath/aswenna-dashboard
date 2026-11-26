import { describe, expect, it } from 'vitest';
import { areas, cultivations, devices, diagnoses, lands, users } from './index';

describe('mock data', () => {
  it('gives every activated device a farmer and a land', () => {
    const activated = devices.filter((d) => d.lifecycle === 'activated');
    expect(activated.length).toBeGreaterThan(0);
    activated.forEach((d) => {
      expect(d.farmerId).not.toBeNull();
      expect(d.landId).not.toBeNull();
    });
  });

  it('leaves in-stock devices unassigned', () => {
    const inStock = devices.filter((d) => d.lifecycle === 'in-stock');
    expect(inStock.length).toBeGreaterThan(0);
    inStock.forEach((d) => {
      expect(d.farmerId).toBeNull();
      expect(d.landId).toBeNull();
    });
  });

  it('includes at least one device that has never reported', () => {
    expect(devices.some((d) => d.lastSeen === null && d.readings.length === 0)).toBe(true);
  });

  it('includes at least one farmer who has not given consent', () => {
    expect(users.some((u) => u.role === 'farmer' && u.consentGiven === false)).toBe(true);
  });

  it('includes at least one deactivated account', () => {
    expect(users.some((u) => u.status === 'deactivated')).toBe(true);
  });

  it('references only existing farmers, lands and areas', () => {
    const userIds = new Set(users.map((u) => u.id));
    const landIds = new Set(lands.map((l) => l.id));
    const areaIds = new Set(areas.map((a) => a.id));

    devices.forEach((d) => {
      if (d.farmerId) expect(userIds.has(d.farmerId)).toBe(true);
      if (d.landId) expect(landIds.has(d.landId)).toBe(true);
    });
    lands.forEach((l) => {
      expect(areaIds.has(l.areaId)).toBe(true);
      expect(userIds.has(l.farmerId)).toBe(true);
    });
    cultivations.forEach((c) => expect(landIds.has(c.landId)).toBe(true));
  });

  it('uses only the four launch crops', () => {
    cultivations.forEach((c) =>
      expect(['paddy', 'chilli', 'big-onion', 'tomato']).toContain(c.crop),
    );
  });

  it('includes diagnoses both above and below the 0.7 confidence threshold', () => {
    expect(diagnoses.some((d) => d.confidence < 0.7)).toBe(true);
    expect(diagnoses.some((d) => d.confidence >= 0.7)).toBe(true);
  });

  it('never reports a battery outside 0 to 100 percent', () => {
    devices.forEach((d) => {
      expect(d.batteryPercent).toBeGreaterThanOrEqual(0);
      expect(d.batteryPercent).toBeLessThanOrEqual(100);
      d.readings.forEach((r) => {
        expect(r.batteryPercent, `${d.serial} reading at ${r.at}`).toBeGreaterThanOrEqual(0);
        expect(r.batteryPercent).toBeLessThanOrEqual(100);
      });
    });
  });

  it('ends each battery history at the device’s current level', () => {
    devices
      .filter((d) => d.readings.length > 0)
      .forEach((d) => {
        const latest = d.readings[d.readings.length - 1];
        expect(latest.batteryPercent, d.serial).toBe(d.batteryPercent);
      });
  });

  it('covers every device type and every lifecycle state', () => {
    ['soil-node', 'weather-station', 'handheld-probe', 'gateway'].forEach((t) =>
      expect(devices.some((d) => d.type === t)).toBe(true),
    );
    ['in-stock', 'activated', 'faulty', 'retired'].forEach((l) =>
      expect(devices.some((d) => d.lifecycle === l)).toBe(true),
    );
  });
});
