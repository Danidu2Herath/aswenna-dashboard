import { describe, expect, it } from 'vitest';
import { deviceTypeLabel, lifecycleChip, lifecycleLabel } from './device';

describe('lifecycleChip', () => {
  it('maps every lifecycle state to its chip variant', () => {
    expect(lifecycleChip('in-stock')).toBe('planned');
    expect(lifecycleChip('activated')).toBe('measured');
    expect(lifecycleChip('faulty')).toBe('note');
    expect(lifecycleChip('retired')).toBe('neutral');
  });
});

describe('labels', () => {
  it('gives every device type a readable label', () => {
    expect(deviceTypeLabel('soil-node')).toBe('Soil node');
    expect(deviceTypeLabel('weather-station')).toBe('Weather station');
    expect(deviceTypeLabel('handheld-probe')).toBe('Handheld probe');
    expect(deviceTypeLabel('gateway')).toBe('Gateway');
  });

  it('gives every lifecycle state a readable label', () => {
    expect(lifecycleLabel('in-stock')).toBe('In stock');
    expect(lifecycleLabel('retired')).toBe('Retired');
  });
});
