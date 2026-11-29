import type { ChipVariant } from '@/components/ui/Chip';
import type { AccountStatus, DeviceLifecycle, DeviceType } from '@/types';
import { strings } from '@/strings';

const LIFECYCLE_CHIP: Record<DeviceLifecycle, ChipVariant> = {
  'in-stock': 'planned',
  activated: 'measured',
  faulty: 'note',
  retired: 'neutral',
};

const LIFECYCLE_LABEL: Record<DeviceLifecycle, string> = {
  'in-stock': strings.chips.inStock,
  activated: strings.chips.activated,
  faulty: strings.chips.faulty,
  retired: strings.chips.retired,
};

export const lifecycleChip = (l: DeviceLifecycle): ChipVariant => LIFECYCLE_CHIP[l];
export const lifecycleLabel = (l: DeviceLifecycle): string => LIFECYCLE_LABEL[l];
export const deviceTypeLabel = (t: DeviceType): string => strings.deviceTypes[t];

export const accountChip = (s: AccountStatus): ChipVariant => (s === 'active' ? 'live' : 'neutral');
export const accountLabel = (s: AccountStatus): string =>
  s === 'active' ? strings.chips.active : strings.chips.deactivated;
