import { useMemo, useState } from 'react';
import { Camera, Check, Pencil } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/Form';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { FilterSelect } from '@/components/data/FilterBar';
import { SearchInput } from '@/components/data/SearchInput';
import { EmptyState } from '@/components/ui/EmptyState';
import { Toast, useToast } from '@/components/ui/Toast';
import { DEFAULT_THRESHOLD, needsReview } from '@/lib/diagnosis';
import { visibleFarmer } from '@/lib/consent';
import { stageLabel } from '@/lib/cultivation';
import { formatRelative } from '@/lib/format';
import { useRole } from '@/auth/RoleContext';
import { cultivationsForLand, landById, reviewDiagnosis, useStore, userById } from '@/mock';
import { useOfficerArea } from './useOfficerArea';
import { cropLabel, cropOptions } from '@/lib/labels';
import { strings } from '@/strings';
import { cn } from '@/lib/cn';

export default function OfficerDiagnosisReview() {
  const { diagnoses } = useOfficerArea();
  const toast = useToast();
  const { user: actor } = useRole();
  const version = useStore();
  const [changing, setChanging] = useState(false);
  const [newPredicted, setNewPredicted] = useState('');
  const [query, setQuery] = useState('');
  const [crop, setCrop] = useState('all');

  const queue = useMemo(
    () =>
      diagnoses.filter((d) => d.reviewStatus === 'pending' && needsReview(d, DEFAULT_THRESHOLD)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [diagnoses, version],
  );

  const [selectedId, setSelectedId] = useState<string | null>(queue[0]?.id ?? null);
  const matches = queue.filter((diagnosis) =>
    (crop === 'all' || diagnosis.crop === crop) &&
    `${diagnosis.predicted} ${cropLabel(diagnosis.crop)}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const selected = matches.find((d) => d.id === selectedId) ?? matches[0] ?? null;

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
          <div className="p-5 pb-3">
            <CardHeader title="Queue" subtitle={`Below ${DEFAULT_THRESHOLD.toFixed(2)} confidence`} />
            <div className="flex flex-wrap gap-2">
              <SearchInput value={query} onChange={setQuery} label="Search diagnoses" placeholder="Search diagnoses" />
              <FilterSelect label={strings.common.crop} value={crop} onChange={setCrop}
                options={[{ value: 'all', label: 'All' }, ...cropOptions]} />
            </div>
          </div>
          {matches.length === 0 && <p className="text-soft px-5 pb-4 text-sm">No diagnoses match your search.</p>}
          <ul className="max-h-[560px] overflow-y-auto px-2 pb-2" data-testid="review-queue">
            {matches.map((d) => (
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
                    {cropLabel(d.crop)} · {formatRelative(d.submittedAt)}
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
                    {cropLabel(selected.crop)} · {land?.name} ·{' '}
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
                <Button onClick={() => {
                    reviewDiagnosis(selected.id, 'confirmed', actor);
                    toast.show('Diagnosis confirmed — treatment tasks added');
                  }}>
                  <Check className="size-4" />
                  {strings.officer.confirmDiagnosis}
                </Button>
                <Button variant="ghost" onClick={() => {
                    setNewPredicted(selected.candidates[0]?.problem ?? '');
                    setChanging(true);
                  }}>
                  <Pencil className="size-4" />
                  {strings.officer.changeDiagnosis}
                </Button>
                <Button variant="light" onClick={() => {
                    reviewDiagnosis(selected.id, 'photo-requested', actor);
                    toast.show('Photo requested from the farmer');
                  }}>
                  <Camera className="size-4" />
                  {strings.officer.requestPhoto}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>

      <Modal
        open={changing && selected !== null}
        onClose={() => setChanging(false)}
        title={strings.officer.changeDiagnosis}
        footer={
          <>
            <Button variant="light" size="sm" onClick={() => setChanging(false)}>
              {strings.common.cancel}
            </Button>
            <Button
              size="sm"
              disabled={!newPredicted}
              onClick={() => {
                if (selected) reviewDiagnosis(selected.id, 'changed', actor, newPredicted);
                setChanging(false);
                toast.show(`Diagnosis changed to ${newPredicted}`);
              }}
            >
              {strings.common.confirm}
            </Button>
          </>
        }
      >
        {selected && (
          <SelectField
            label="Correct diagnosis"
            value={newPredicted}
            onChange={(e) => setNewPredicted(e.target.value)}
            options={selected.candidates.map((c) => ({
              value: c.problem,
              label: `${c.problem} (${Math.round(c.confidence * 100)}%)`,
            }))}
            hint="Choose the problem you believe the photo shows."
          />
        )}
      </Modal>

      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
