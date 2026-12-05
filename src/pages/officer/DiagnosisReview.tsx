import { useState } from 'react';
import { useParams } from 'react-router';
import { Camera, Check, Pencil, X } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SelectField, TextAreaField, TextField } from '@/components/ui/Form';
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
import { cultivationsForLand, landById, reviewDiagnosis, userById } from '@/mock';
import { useOfficerArea } from './useOfficerArea';
import { cropLabel, cropOptions } from '@/lib/labels';
import { strings } from '@/strings';
import { cn } from '@/lib/cn';
import type { ReviewStatus } from '@/types';

export default function OfficerDiagnosisReview() {
  const { diagnoses } = useOfficerArea();
  const toast = useToast();
  const { user: actor } = useRole();
  const { id: routeId } = useParams();
  const [changing, setChanging] = useState(false);
  const [newPredicted, setNewPredicted] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [crop, setCrop] = useState('all');
  const [choice, setChoice] = useState<{ routeId?: string; id: string } | null>(null);
  const queue = diagnoses.filter((d) => d.reviewStatus === 'pending' && needsReview(d, DEFAULT_THRESHOLD))
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const matches = queue.filter((diagnosis) =>
    (crop === 'all' || diagnosis.crop === crop) &&
    `${diagnosis.predicted} ${cropLabel(diagnosis.crop)}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const selectedId = choice?.routeId === routeId && choice ? choice.id : routeId;
  const selected = matches.find((item) => item.id === selectedId) ??
    (routeId && selectedId === routeId && !query.trim() && crop === 'all'
      ? diagnoses.find((item) => item.id === routeId) : undefined) ?? matches[0];
  const land = selected ? landById(selected.landId) : null;
  const owner = selected ? userById(selected.farmerId) : null;
  const farmer = owner ? visibleFarmer(owner) : null;

  function finish(status: Exclude<ReviewStatus, 'pending'>, correction?: string) {
    if (!selected) return;
    const issue = reviewDiagnosis(selected.id, status, actor, correction, note);
    setError(issue);
    if (issue) return;
    setChanging(false);
    setNote('');
    toast.show('Decision saved to the farmer’s notification inbox');
  }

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
          {queue.length === 0 && <EmptyState title={strings.officer.reviewEmpty} />}
          {queue.length > 0 && matches.length === 0 &&
            <p className="text-soft px-5 pb-4 text-sm">No diagnoses match your search.</p>}
          <ul className="max-h-[560px] overflow-y-auto px-2 pb-2" data-testid="review-queue">
            {matches.map((d) => (
              <li key={d.id}>
                <button
                  data-testid="queue-item"
                  data-confidence={d.confidence}
                  onClick={() => { setChoice({ routeId, id: d.id }); setNote(''); setError(null); }}
                  className={cn(
                    'rounded-panel mb-1 w-full px-3 py-3 text-left transition-colors duration-200',
                    selected?.id === d.id ? 'bg-accent/10' : 'hover:bg-raised',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">{d.predicted}</span>
                    <span className="tabular text-soft text-xs">
                      {d.manualReview ? 'Manual' : `${Math.round(d.confidence * 100)}%`}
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
                {selected.photoUrl ? (
                  <img src={selected.photoUrl} alt="Submitted crop photo" className="rounded-panel bg-bg h-44 w-full object-contain" />
                ) : (
                  <div className="rounded-panel bg-bg text-soft grid h-44 place-items-center p-4 text-center text-sm">
                    No original photo attached to this demo record
                  </div>
                )}
                <div>
                  <h3 className="font-heading text-xl font-semibold">{selected.predicted}</h3>
                  <p className="text-soft mt-1 text-sm">
                    {cropLabel(selected.crop)}
                    {farmer?.consented && land ? ` · ${land.name}` : ''}
                    {cultivation ? ` · ${stageLabel(cultivation.stage)}` : ''}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Chip variant="estimated" label={selected.manualReview ? 'Manual photo review' : `Confidence ${Math.round(selected.confidence * 100)}%`} />
                    <Chip
                      variant={farmer?.consented ? 'measured' : 'note'}
                      label={farmer?.consented ? farmer.name : strings.officer.consentNotGiven}
                    />
                    <Chip variant="neutral" label={formatRelative(selected.submittedAt)} />
                  </div>
                </div>
              </div>
            </Card>

            {selected.candidates.length > 0 && <Card>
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
            </Card>}

            <Card>
              {selected.reviewStatus === 'pending' ? (
                <>
                  <CardHeader title="Your decision" subtitle="The outcome and note appear in the farmer’s notification inbox." />
                  <TextAreaField label="Note to farmer" hint="Required if you reject the diagnosis."
                    rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
                  {error && !changing && <p role="alert" className="text-danger mt-2 text-sm">{error}</p>}
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {!selected.manualReview && <Button onClick={() => finish('confirmed')}>
                      <Check className="size-4" />
                      {strings.officer.confirmDiagnosis}
                    </Button>}
                    <Button variant="ghost" onClick={() => {
                      setNewPredicted(selected.candidates[0]?.problem ?? '');
                      setError(null);
                      setChanging(true);
                    }}>
                      <Pencil className="size-4" />
                      {selected.manualReview ? 'Record diagnosis' : strings.officer.changeDiagnosis}
                    </Button>
                    <Button variant="light" onClick={() => finish('photo-requested')}>
                      <Camera className="size-4" />
                      {strings.officer.requestPhoto}
                    </Button>
                    <Button variant="danger" onClick={() => finish('rejected')}>
                      <X className="size-4" /> Reject diagnosis
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <CardHeader title="Review complete" subtitle={selected.reviewStatus.replace('-', ' ')} />
                  {selected.reviewNote && <p className="text-soft whitespace-pre-wrap">{selected.reviewNote}</p>}
                </>
              )}
            </Card>
          </div>
        )}
      </div>

      <Modal
        open={changing && selected !== null}
        onClose={() => setChanging(false)}
        title={selected?.manualReview ? 'Record diagnosis' : strings.officer.changeDiagnosis}
        footer={
          <>
            <Button variant="light" size="sm" onClick={() => setChanging(false)}>
              {strings.common.cancel}
            </Button>
            <Button
              size="sm"
              disabled={!newPredicted.trim()}
              onClick={() => finish('changed', newPredicted)}
            >
              {strings.common.confirm}
            </Button>
          </>
        }
      >
        {selected?.manualReview ? (
          <TextField label="Diagnosis" value={newPredicted} onChange={(event) => setNewPredicted(event.target.value)} />
        ) : selected && (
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
        {error && changing && <p role="alert" className="text-danger mt-2 text-sm">{error}</p>}
      </Modal>

      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
