import { describe, expect, it } from 'vitest';
import { isFallingBehind, stageLabel } from './cultivation';
import type { Cultivation } from '@/types';

const c = (over: Partial<Cultivation>): Cultivation =>
  ({ overdueTasks: 0, cropHealthIndex: 0.7, expectedHealthIndex: 0.65, ...over }) as Cultivation;

describe('isFallingBehind', () => {
  it('flags a cultivation with overdue tasks', () => {
    expect(isFallingBehind(c({ overdueTasks: 2 }))).toBe(true);
  });

  it('flags a cultivation whose crop health is under the expected curve', () => {
    expect(isFallingBehind(c({ cropHealthIndex: 0.5, expectedHealthIndex: 0.65 }))).toBe(true);
  });

  it('does not flag a healthy cultivation that is up to date', () => {
    expect(isFallingBehind(c({}))).toBe(false);
  });
});

describe('stageLabel', () => {
  it('gives every growth stage a readable label', () => {
    expect(stageLabel('land-prep')).toBe('Land preparation');
    expect(stageLabel('harvest')).toBe('Harvest');
  });
});
