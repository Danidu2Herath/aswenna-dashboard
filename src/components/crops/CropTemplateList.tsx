import { useState } from 'react';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip, type ChipVariant } from '@/components/ui/Chip';
import { formatDate } from '@/lib/format';
import { cropTemplates, useStore } from '@/mock';
import type { CropTemplate, CropTemplateStatus } from '@/types';

const STATUS: Record<CropTemplateStatus, { label: string; variant: ChipVariant }> = {
  draft: { label: 'Draft', variant: 'neutral' },
  pending: { label: 'Awaiting review', variant: 'note' },
  'changes-requested': { label: 'Changes requested', variant: 'estimated' },
  approved: { label: 'Approved', variant: 'live' },
};

export function CropTemplateStatusChip({ status }: { status: CropTemplateStatus }) {
  return <Chip {...STATUS[status]} />;
}

export function CropTemplateList({
  officer = false,
  onOpen,
}: {
  officer?: boolean;
  onOpen: (id: string) => void;
}) {
  useStore();
  const [status, setStatus] = useState(officer ? 'pending' : 'all');
  const [crop, setCrop] = useState('all');
  const available = cropTemplates.filter((entry) => !officer || entry.status !== 'draft');
  const rows = [...available]
    .filter((entry) =>
      (status === 'all' || entry.status === status) &&
      (crop === 'all' || entry.cropName.toLowerCase() === crop),
    )
    .sort((a, b) => officer
      ? (a.submittedAt ?? a.updatedAt).localeCompare(b.submittedAt ?? b.updatedAt)
      : b.updatedAt.localeCompare(a.updatedAt));
  const crops = new Map(available.map((entry) => [entry.cropName.toLowerCase(), entry.cropName]));
  const columns: Column<CropTemplate>[] = [
    { key: 'cropName', header: 'Crop', sortable: true, render: (entry) => <span className="font-medium">{entry.cropName}</span> },
    { key: 'version', header: 'Version', render: (entry) => entry.version },
    { key: 'status', header: 'Status', render: (entry) => <CropTemplateStatusChip status={entry.status} /> },
    { key: 'source', header: 'Source guide', render: (entry) => entry.source || '—' },
    { key: 'reviewer', header: 'Reviewer', render: (entry) => entry.review?.reviewer ?? '—' },
    officer
      ? {
          key: 'submittedAt', header: 'Submitted', sortable: true,
          render: (entry) => entry.submittedAt ? formatDate(entry.submittedAt) : '—',
        }
      : { key: 'updatedAt', header: 'Updated', sortable: true, render: (entry) => formatDate(entry.updatedAt) },
    {
      key: 'actions', header: 'Actions',
      render: (entry) => (
        <Button
          variant="light"
          size="sm"
          aria-label={`${officer && entry.status === 'pending' ? 'Review' : 'Open'} ${entry.cropName} v${entry.version}`}
          onClick={() => onOpen(entry.id)}
        >
          {officer && entry.status === 'pending' ? 'Review' : 'Open'}
        </Button>
      ),
    },
  ];

  return (
    <Card>
      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(entry) => entry.id}
        searchKeys={['cropName', 'version', 'source', 'submittedBy']}
        pageSize={15}
        toolbar={
          <>
            <FilterSelect label="Crop" value={crop} onChange={setCrop} options={[
              { value: 'all', label: 'All' },
              ...[...crops].sort((a, b) => a[1].localeCompare(b[1])).map(([value, label]) => ({ value, label })),
            ]} />
            <FilterSelect label="Review status" value={status} onChange={setStatus} options={[
              { value: 'all', label: 'All' },
              ...Object.entries(STATUS)
                .filter(([value]) => !officer || value !== 'draft')
                .map(([value, item]) => ({ value, label: item.label })),
            ]} />
          </>
        }
        emptyDescription="Try a different crop, review status, or search term."
      />
    </Card>
  );
}
