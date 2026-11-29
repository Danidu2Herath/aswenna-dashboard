import type { Crop, Diagnosis, ReviewStatus } from '@/types';
import { lands } from './lands';
import { daysAgo, makeRng, round } from './rng';

const rng = makeRng(88);

const PROBLEMS: Record<Crop, string[]> = {
  paddy: ['Rice blast', 'Brown planthopper', 'Bacterial leaf blight', 'Sheath blight'],
  chilli: ['Anthracnose', 'Chilli leaf curl virus', 'Thrips damage', 'Bacterial wilt'],
  'big-onion': ['Purple blotch', 'Downy mildew', 'Onion thrips', 'Basal rot'],
  tomato: ['Early blight', 'Tomato leaf curl virus', 'Whitefly infestation', 'Fruit borer'],
};

const CROPS: Crop[] = ['paddy', 'chilli', 'big-onion', 'tomato'];

export const diagnoses: Diagnosis[] = Array.from({ length: 48 }, (_, i) => {
  const land = lands[i % lands.length];
  const crop = CROPS[i % CROPS.length];
  const options = PROBLEMS[crop];
  // Roughly half fall below the 0.7 escalation threshold so the officer queue is never empty.
  const confidence = i % 2 === 0 ? round(0.42 + rng() * 0.26, 2) : round(0.74 + rng() * 0.24, 2);
  const second = round(confidence * (0.5 + rng() * 0.3), 2);
  const third = round(second * 0.6, 2);
  const pending = confidence < 0.7 && i % 5 !== 0;
  const reviewStatus: ReviewStatus = pending
    ? 'pending'
    : confidence >= 0.7
      ? 'confirmed'
      : i % 3 === 0
        ? 'changed'
        : 'photo-requested';

  return {
    id: `diag-${i + 1}`,
    landId: land.id,
    farmerId: land.farmerId,
    crop,
    submittedAt: daysAgo(i % 14, -(i % 9)),
    photoHue: 70 + ((i * 23) % 120),
    predicted: options[i % options.length],
    confidence,
    candidates: [
      { problem: options[i % options.length], confidence },
      { problem: options[(i + 1) % options.length], confidence: second },
      { problem: options[(i + 2) % options.length], confidence: third },
    ],
    reviewStatus,
    reviewedById: reviewStatus === 'pending' ? null : 'user-officer-1',
  };
});

export const pendingDiagnoses = diagnoses.filter((d) => d.reviewStatus === 'pending');
export const diagnosisById = (id: string | null) => diagnoses.find((d) => d.id === id) ?? null;
