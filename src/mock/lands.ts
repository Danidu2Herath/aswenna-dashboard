import type { Crop, Cultivation, GrowthStage, Land, SoilSource } from '@/types';
import { daysAgo, makeRng, pick, round } from './rng';
import { farmersOnly } from './users';

const rng = makeRng(7);

const REGIONS = ['DL1b', 'DL1c', 'IL1a', 'IM2a', 'IU3b', 'WM3a'];
const SOIL_GROUPS = [
  'Reddish Brown Earth',
  'Low Humic Gley',
  'Non-Calcic Brown',
  'Immature Brown Loam',
  'Red Yellow Podzolic',
];
const WATER = ['Minor tank', 'Major irrigation scheme', 'Agro well', 'Rain-fed', 'River diversion'];
const LAND_NAMES = ['Upper paddy plot', 'Lower field', 'Home garden plot', 'Tank-side field', 'Roadside plot', 'Hill plot'];
const SOURCES: SoilSource[] = ['measured', 'estimated', 'reported'];
const CROPS: Crop[] = ['paddy', 'chilli', 'big-onion', 'tomato'];
const STAGES: GrowthStage[] = [
  'land-prep',
  'sowing',
  'vegetative',
  'flowering',
  'fruiting',
  'maturity',
  'harvest',
];

export const lands: Land[] = farmersOnly.flatMap((farmer, i) => {
  const count = i % 5 === 0 ? 2 : 1;
  return Array.from({ length: count }, (_, j) => {
    const soilSource = SOURCES[(i + j) % 3];
    return {
      id: `land-${i + 1}-${j + 1}`,
      name: LAND_NAMES[(i + j) % LAND_NAMES.length],
      farmerId: farmer.id,
      areaId: farmer.areaId!,
      hectares: round(0.2 + rng() * 1.8, 2),
      agroEcologicalRegion: pick(rng, REGIONS),
      soilGroup: pick(rng, SOIL_GROUPS),
      soilSource,
      waterSource: pick(rng, WATER),
      phValue: soilSource === 'measured' ? round(5.4 + rng() * 2, 1) : null,
    };
  });
});

export const cultivations: Cultivation[] = lands.map((land, i) => {
  const crop = CROPS[i % CROPS.length];
  const stage = STAGES[(i + 2) % STAGES.length];
  const plantedDaysAgo = 20 + (i % 70);
  // Roughly one plot in five is behind: overdue tasks or health under the curve.
  const behind = i % 5 === 0;
  const expected = round(0.52 + rng() * 0.2, 2);
  return {
    id: `cult-${i + 1}`,
    landId: land.id,
    crop,
    plantedOn: daysAgo(plantedDaysAgo),
    stage,
    expectedHarvest: daysAgo(plantedDaysAgo - 120),
    openTasks: 2 + (i % 5),
    overdueTasks: behind ? 1 + (i % 3) : 0,
    cropHealthIndex: behind ? round(expected - 0.08 - rng() * 0.1, 2) : round(expected + rng() * 0.12, 2),
    expectedHealthIndex: expected,
    lastSatelliteReading: i % 9 === 0 ? null : daysAgo(1 + (i % 12)),
  };
});

export const landById = (id: string | null) => lands.find((l) => l.id === id) ?? null;
export const cultivationsForLand = (landId: string) => cultivations.filter((c) => c.landId === landId);
