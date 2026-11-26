import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { formatRelative } from '@/lib/format';
import { cropTemplates } from '@/mock';
import { strings } from '@/strings';
import type { Crop } from '@/types';

const CROP_LABEL: Record<Crop, string> = {
  paddy: 'Paddy',
  chilli: 'Chilli',
  'big-onion': 'Big onion',
  tomato: 'Tomato',
};

export default function AdminCropTemplates() {
  return (
    <>
      <PageHeader title={strings.admin.cropsTitle} subtitle={strings.admin.cropsSubtitle} />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cropTemplates.map((t) => (
          <Card key={t.id} interactive className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-heading text-lg font-semibold">{CROP_LABEL[t.crop]}</h3>
                <p className="text-soft text-xs">Version {t.version}</p>
              </div>
              <Chip
                variant={t.expertReviewed ? 'live' : 'note'}
                label={t.expertReviewed ? strings.admin.reviewed : strings.admin.awaitingExpert}
              />
            </div>

            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-soft">Tasks</dt>
                <dd className="tabular font-medium">{t.taskCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-soft">Growth stages</dt>
                <dd className="tabular font-medium">{t.stages}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-soft">Reviewed by</dt>
                <dd className="truncate font-medium">{t.reviewedBy ?? '—'}</dd>
              </div>
            </dl>

            <p className="text-soft text-xs">Updated {formatRelative(t.updatedAt)}</p>
            <Button variant="light" size="sm" withArrow className="w-full">
              Open template
            </Button>
          </Card>
        ))}
      </div>
    </>
  );
}
