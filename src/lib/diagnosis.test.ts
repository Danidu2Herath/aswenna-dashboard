import { describe, expect, it } from 'vitest';
import { escalationRate, needsReview } from './diagnosis';
import type { Diagnosis } from '@/types';

const d = (confidence: number) => ({ confidence }) as Diagnosis;

describe('needsReview', () => {
  it('escalates a diagnosis below the threshold', () => {
    expect(needsReview(d(0.62), 0.7)).toBe(true);
  });

  it('does not escalate at exactly the threshold', () => {
    expect(needsReview(d(0.7), 0.7)).toBe(false);
  });

  it('does not escalate above the threshold', () => {
    expect(needsReview(d(0.95), 0.7)).toBe(false);
  });
});

describe('escalationRate', () => {
  it('computes the share of a set that needs review', () => {
    expect(escalationRate([d(0.5), d(0.9)], 0.7)).toBe(0.5);
  });

  it('rises when the threshold rises', () => {
    const set = [d(0.5), d(0.75), d(0.9)];
    expect(escalationRate(set, 0.6)).toBeLessThan(escalationRate(set, 0.8));
  });

  it('is zero for an empty set', () => {
    expect(escalationRate([], 0.7)).toBe(0);
  });
});
