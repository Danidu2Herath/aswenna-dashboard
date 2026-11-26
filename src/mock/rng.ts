/** Deterministic pseudo-random helpers so the prototype looks the same on every load. */
export function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

export const DAY = 86_400_000;
export const NOW = new Date('2026-11-26T09:00:00+05:30').getTime();

export function daysAgo(days: number, hourOffset = 0): string {
  return new Date(NOW - days * DAY + hourOffset * 3_600_000).toISOString();
}

export function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length) % items.length];
}

export function range(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i);
}

export function round(n: number, dp = 1): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}
