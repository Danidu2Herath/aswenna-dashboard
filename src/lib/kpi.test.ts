import { describe, expect, it } from 'vitest';
import { kpiStatus } from './kpi';

describe('kpiStatus', () => {
  it('marks a KPI met at its target', () => {
    expect(kpiStatus(60, 60)).toBe('met');
  });

  it('marks a KPI met above its target', () => {
    expect(kpiStatus(72, 70)).toBe('met');
  });

  it('marks a KPI close within ten percent below its target', () => {
    expect(kpiStatus(65, 70)).toBe('close');
    expect(kpiStatus(63, 70)).toBe('close');
  });

  it('marks a KPI missed more than ten percent below its target', () => {
    expect(kpiStatus(40, 70)).toBe('missed');
    expect(kpiStatus(74, 90)).toBe('missed');
  });
});
