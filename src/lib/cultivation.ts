import type { Cultivation, GrowthStage } from '@/types';

const STAGE_LABEL: Record<GrowthStage, string> = {
  'land-prep': 'Land preparation',
  sowing: 'Sowing',
  vegetative: 'Vegetative',
  flowering: 'Flowering',
  fruiting: 'Fruiting',
  maturity: 'Maturity',
  harvest: 'Harvest',
};

export const stageLabel = (s: GrowthStage): string => STAGE_LABEL[s];
export const STAGES = Object.keys(STAGE_LABEL) as GrowthStage[];

/** Behind means overdue tasks, or satellite crop health under the expected curve. */
export function isFallingBehind(c: Cultivation): boolean {
  return c.overdueTasks > 0 || c.cropHealthIndex < c.expectedHealthIndex;
}
