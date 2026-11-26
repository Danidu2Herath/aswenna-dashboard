import { useMemo, useState } from 'react';
import { Camera, Check, Pencil } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Toast, useToast } from '@/components/ui/Toast';
import { DEFAULT_THRESHOLD, needsReview } from '@/lib/diagnosis';
import { visibleFarmer } from '@/lib/consent';
import { stageLabel } from '@/lib/cultivation';
import { formatRelative } from '@/lib/format';
import { cultivationsForLand, landById, userById } from '@/mock';
import { useOfficerArea } from './useOfficerArea';
import { strings } from '@/strings';
import { cn } from '@/lib/cn';

const CROP_LABEL: Record<string, string> = {
  paddy: 'Paddy',
  chilli: 'Chilli',
  'big-onion': 'Big onion',
  tomato: 'Tomato',
};

export default function OfficerDiagnosisReview() {
  const { diagnoses } = useOfficerArea();
  const toast = useToast();

  const queue = useMemo(
    () =>
      diagnoses.filter((d) => d.reviewStatus === 'pending' && needsReview(d, DEFAULT_THRESHOLD)),
    [diagnoses],
  );

  const [selectedId, setSelectedId] = useState<string | null>(queue[0]?.id ?? null);
  const selected = queue.find((d) => d.id === selectedId) ?? queue[0] ?? null;

  if (queue.length === 0) {
    return (
      <>
        <PageHeader title={strings.officer.reviewTitle} subtitle={strings.officer.reviewSubtitle} />
        <Card>
          <EmptyState title={strings.officer.reviewEmpty} description="Nothing fell below the confidence threshold." />
        </Card>
      </>
    );
  }

  const land = selected ? landById(selected.landId) : null;
  const farmer = selected ? visibleFarmer(userById(selected.farmerId)!) : null;
  const cultivation = land ? cultivationsForLand(land.id)[0] : null;

  return (
    <>
      <PageHeader
        title={strings.officer.reviewTitle}
        subtitle={strings.officer.reviewSubtitle}
        actions={<Chip variant="note" label={`${queue.length} waiting`} />}
      />

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="self-start xl:col-span-1" padded={false}>
          <div className="p-5 pb-0">
            <CardHeader title="Queue" subtitle={`Below ${DEFAULT_THRESHOLD.toFixed(2)} confidence`} />
          </div>
          <ul className="max-h-[560px] overflow-y-auto px-2 pb-2" data-testid="review-queue">
            {queue.map((d) => (
              <li key={d.id}>
                <button
                  data-testid="queue-item"
                  data-confidence={d.confidence}
                  onClick={() => setSelectedId(d.id)}
                  className={cn(
                    'rounded-panel mb-1 w-full px-3 py-3 text-left transition-colors duration-200',
                    selected?.id === d.id ? 'bg-accent/10' : 'hover:bg-raised',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">{d.predicted}</span>
                    <span className="tabular text-soft text-xs">
                      {Math.round(d.confidence * 100)}%
                    </span>
                  </div>
                  <p className="text-soft mt-0.5 truncate text-xs">
                    {CROP_LABEL[d.crop]} · {formatRelative(d.submittedAt)}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        {selected && (
          <div className="flex flex-col gap-5 xl:col-span-2">
            <Card>
              <div className="grid gap-5 sm:grid-cols-[200px_1fr]">
                <div
                  aria-label="Submitted photo"
                  className="rounded-panel h-44 w-full"
                  style={{
                    background: `linear-gradient(145deg, hsl(${selected.photoHue} 45% 42%), hsl(${selected.photoHue + 30} 38% 26%))`,
                  }}
                />
                <div>
                  <h3 className="font-heading text-xl font-semibold">{selected.predicted}</h3>
                  <p className="text-soft mt-1 text-sm">
                    {CROP_LABEL[selected.crop]} · {land?.name} ·{' '}
                    {cultivation ? stageLabel(cultivation.stage) : '—'}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Chip variant="estimated" label={`Confidence ${Math.round(selected.confidence * 100)}%`} />
                    <Chip
                      variant={farmer?.consented ? 'measured' : 'note'}
                      label={farmer?.consented ? farmer.name : strings.officer.consentNotGiven}
                    />
                    <Chip variant="neutral" label={formatRelative(selected.submittedAt)} />
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title={strings.officer.candidates} subtitle="What the model considered" />
              <ul className="flex flex-col gap-3.5">
                {selected.candidates.map((c) => (
                  <li key={c.problem} className="flex items-center gap-4">
                    <span className="min-w-0 flex-1 truncate text-sm">{c.problem}</span>
                    <span className="w-32">
                      <ProgressBar value={c.confidence * 100} tone="accent" />
                    </span>
                    <span className="tabular w-10 text-right text-sm">
                      {Math.round(c.confidence * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <CardHeader title="Your decision" subtitle="Confirming adds treatment tasks to the farmer's plan" />
              <div className="flex flex-wrap gap-2.5">
                <Button onClick={() => toast.show('Diagnosis confirmed — treatment tasks added')}>
                  <Check className="size-4" />
                  {strings.officer.confirmDiagnosis}
                </Button>
                <Button variant="ghost" onClick={() => toast.show('Diagnosis changed')}>
                  <Pencil className="size-4" />
                  {strings.officer.changeDiagnosis}
                </Button>
                <Button variant="light" onClick={() => toast.show('Photo requested from the farmer')}>
                  <Camera className="size-4" />
                  {strings.officer.requestPhoto}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>

      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
