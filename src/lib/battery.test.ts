import { describe, expect, it } from 'vitest';
import { batteryState, isSilent } from './battery';
import { daysAgo } from '@/mock/rng';

describe('batteryState', () => {
  it('classifies a healthy battery as ok', () => {
    expect(batteryState(80)).toBe('ok');
    expect(batteryState(41)).toBe('ok');
  });

  it('classifies a draining battery as low', () => {
    expect(batteryState(40)).toBe('low');
    expect(batteryState(15)).toBe('low');
  });

  it('classifies a nearly dead battery as critical', () => {
    expect(batteryState(14)).toBe('critical');
    expect(batteryState(0)).toBe('critical');
  });
});

describe('isSilent', () => {
  it('treats a device that has never reported as silent', () => {
    expect(isSilent(null)).toBe(true);
  });

  it('treats a device that reported today as reporting', () => {
    expect(isSilent(daysAgo(0, -2))).toBe(false);
  });

  it('treats a device last heard from days ago as silent', () => {
    expect(isSilent(daysAgo(4))).toBe(true);
  });
});
