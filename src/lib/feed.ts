import { NOW } from '@/mock/rng';

/** A feed is stale once it has not updated within its own freshness window. */
export function feedIsStale(lastUpdated: string, maxAgeHours: number): boolean {
  return NOW - new Date(lastUpdated).getTime() > maxAgeHours * 3_600_000;
}
