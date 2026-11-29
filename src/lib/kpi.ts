export type KpiStatus = 'met' | 'close' | 'missed';

/** A measure is `close` when it sits within 10% (relative) below its target. */
export function kpiStatus(value: number, target: number): KpiStatus {
  if (value >= target) return 'met';
  return value >= target * 0.9 ? 'close' : 'missed';
}
