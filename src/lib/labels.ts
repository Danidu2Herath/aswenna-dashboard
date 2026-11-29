import type { Crop } from '@/types';
import { strings } from '@/strings';

export const cropLabel = (crop: Crop): string => strings.crops[crop];
export const CROPS: Crop[] = ['paddy', 'chilli', 'big-onion', 'tomato'];
export const cropOptions = CROPS.map((value) => ({ value, label: cropLabel(value) }));
