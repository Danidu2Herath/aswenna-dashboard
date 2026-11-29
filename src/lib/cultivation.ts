import type { Cultivation, GrowthStage } from '@/types';
import { strings } from '@/strings';

export const stageLabel = (s: GrowthStage): string => strings.stages[s];
export const STAGES = Object.keys(strings.stages) as GrowthStage[];

/** Behind means overdue tasks, or satellite crop health under the expected curve. */
export function isFallingBehind(c: Cultivation): boolean {
  return c.overdueTasks > 0 || c.cropHealthIndex < c.expectedHealthIndex;
}
