import { useMemo, useState } from 'react';
import { Microscope, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { BarChart } from '@/components/charts/BarChart';
import { DEFAULT_THRESHOLD, escalationRate, needsReview } from '@/lib/diagnosis';
import { formatDate } from '@/lib/format';
import { diagnoses, modelVersions } from '@/mock';
import { strings } from '@/strings';
import type { Crop } from '@/types';

const CROPS: Crop[] = ['paddy', 'chilli', 'big-onion', 'tomato'];
const CROP_LABEL: Record<Crop, string> = {
  paddy: 'Paddy',
  chilli: 'Chilli',
  'big-onion': 'Big onion',
  tomato: 'Tomato',
};

export default function AdminDiagnosisModel() {
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD);
  const active = modelVersions.find((m) => m.active)!;

  const escalated = useMemo(
    () => diagnoses.filter((d) => needsReview(d, threshold)).length,
    [threshold],
  );
  const rate = escalationRate(diagnoses, threshold);

  const perCrop = CROPS.map((crop) => {
    const set = diagnoses.filter((d) => d.crop === crop);
    const mean = set.reduce((sum, d) => sum + d.confidence, 0) / (set.length || 1);
    return { crop: CROP_LABEL[crop], confidence: Math.round(mean * 100) };
  });

  return (
    <>
      <PageHeader title={strings.admin.modelTitle} subtitle={strings.admin.modelSubtitle} />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active model" value={active.version} icon={Microscope} tone="tertiary" />
        <StatCard label="Accuracy" value={`${Math.round(active.accuracy * 100)}%`} icon={Microscope} />
        <StatCard label={strings.admin.escalated} value={escalated} icon={ShieldAlert} />
        <StatCard
          label={strings.admin.autoConfirmed}
          value={diagnoses.length - escalated}
          icon={Microscope}
          tone="tertiary"
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title={strings.admin.threshold} subtitle={strings.admin.thresholdHint} />
          <div className="flex items-baseline gap-3">
            <span className="font-heading tabular text-4xl font-semibold">{threshold.toFixed(2)}</span>
            <span className="text-soft text-sm" data-testid="escalated-count">
              {escalated} of {diagnoses.length} escalated ({Math.round(rate * 100)}%)
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={0.95}
            step={0.05}
            value={threshold}
            aria-label={strings.admin.threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="accent-accent mt-5 w-full"
          />
          <div className="text-soft mt-2 flex justify-between text-xs">
            <span>0.50</span>
            <span>0.95</span>
          </div>
        </Card>

        <Card>
          <CardHeader title="Mean confidence by crop" />
          <BarChart data={perCrop} xKey="crop" barKey="confidence" tone="tertiary" height={220} />
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader title="Model versions" />
        <div className="flex flex-col">
          {modelVersions.map((m) => (
            <div
              key={m.version}
              className="border-card-line/70 flex items-center gap-4 border-b py-3.5 last:border-0"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{m.version}</p>
                <p className="text-soft text-xs">Released {formatDate(m.releasedAt)}</p>
              </div>
              <div className="w-32">
                <ProgressBar value={m.accuracy * 100} tone={m.active ? 'tertiary' : 'accent'} />
              </div>
              <span className="tabular w-12 text-sm">{Math.round(m.accuracy * 100)}%</span>
              {m.active ? <Chip variant="live" label="Active" /> : <Chip variant="neutral" label="Retired" />}
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
