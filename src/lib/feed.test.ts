import { describe, expect, it } from 'vitest';
import { feedIsStale } from './feed';
import { daysAgo } from '@/mock/rng';

describe('feedIsStale', () => {
  it('treats a feed updated inside its window as fresh', () => {
    expect(feedIsStale(daysAgo(0, -1), 6)).toBe(false);
  });

  it('treats a feed past its window as stale', () => {
    expect(feedIsStale(daysAgo(9), 120)).toBe(true);
  });

  it('treats a feed exactly at its window as fresh', () => {
    expect(feedIsStale(daysAgo(0, -6), 6)).toBe(false);
  });
});
