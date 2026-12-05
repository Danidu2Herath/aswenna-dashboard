import type { Diagnosis } from '@/types';

export const DEFAULT_THRESHOLD = 0.7;

/** Below the threshold the model is not confident enough to stand on its own (FR10). */
export function needsReview(d: Pick<Diagnosis, 'confidence' | 'manualReview'>, threshold: number): boolean {
  return Boolean(d.manualReview) || d.confidence < threshold;
}

export function escalationRate(ds: Pick<Diagnosis, 'confidence' | 'manualReview'>[], threshold: number): number {
  if (ds.length === 0) return 0;
  return ds.filter((d) => needsReview(d, threshold)).length / ds.length;
}
