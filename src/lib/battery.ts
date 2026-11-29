import type { ChipVariant } from '@/components/ui/Chip';
import { NOW } from '@/mock/rng';
import { strings } from '@/strings';

export type BatteryState = 'ok' | 'low' | 'critical';

/** Above 40% is healthy; 15–40% raises a maintenance task; below 15% needs a visit now. */
export function batteryState(percent: number): BatteryState {
  if (percent > 40) return 'ok';
  return percent >= 15 ? 'low' : 'critical';
}

export const batteryChip: Record<BatteryState, ChipVariant> = {
  ok: 'live',
  low: 'estimated',
  critical: 'note',
};

export const batteryLabel: Record<BatteryState, string> = {
  ok: strings.chips.ok,
  low: strings.chips.low,
  critical: strings.chips.critical,
};

/** A device is silent once a full day has passed with no reading — or if it never reported at all. */
export function isSilent(lastSeen: string | null, hours = 24): boolean {
  if (lastSeen === null) return true;
  return NOW - new Date(lastSeen).getTime() > hours * 3_600_000;
}
