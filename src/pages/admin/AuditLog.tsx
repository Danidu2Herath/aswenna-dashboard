import { useMemo, useState } from 'react';
import { ChevronRight, Download } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Chip } from '@/components/ui/Chip';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { formatDateTime } from '@/lib/format';
import { auditEntries } from '@/mock';
import { strings } from '@/strings';
import type { AuditEntry } from '@/types';
import { cn } from '@/lib/cn';

const CATEGORIES = ['auth', 'account', 'device', 'diagnosis', 'broadcast', 'consent', 'system'] as const;

const CATEGORY_CHIP: Record<AuditEntry['category'], 'measured' | 'planned' | 'note' | 'neutral'> = {
  auth: 'neutral',
  account: 'planned',
  device: 'measured',
  diagnosis: 'note',
  broadcast: 'planned',
  consent: 'note',
  system: 'measured',
};

export default function AdminAuditLog() {
  const [actor, setActor] = useState('all');
  const [category, setCategory] = useState('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const actors = useMemo(
    () => Array.from(new Set(auditEntries.map((e) => e.actorName))).sort(),
    [],
  );

  const rows = useMemo(
    () =>
      auditEntries.filter(
        (e) =>
          (actor === 'all' || e.actorName === actor) &&
          (category === 'all' || e.category === category),
      ),
    [actor, category],
  );

  const columns: Column<AuditEntry>[] = [
    {
      key: 'at',
      header: 'When',
      sortable: true,
      width: '180px',
      render: (e) => <span className="text-soft tabular text-xs">{formatDateTime(e.at)}</span>,
    },
    {
      key: 'actorName',
      header: 'Who',
      sortable: true,
      render: (e) => (
        <span className="flex items-center gap-2.5">
          <Avatar name={e.actorName} size="sm" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{e.actorName}</span>
            <span className="text-soft block truncate text-xs">{strings.roles[e.actorRole]}</span>
          </span>
        </span>
      ),
    },
    { key: 'action', header: 'Action', sortable: true, render: (e) => e.action },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      render: (e) => <Chip variant={CATEGORY_CHIP[e.category]} label={e.category} />,
    },
    {
      key: 'target',
      header: 'Target',
      render: (e) => <span className="text-soft">{e.target}</span>,
    },
    {
      key: 'expand',
      header: '',
      align: 'right',
      width: '48px',
      render: (e) => (
        <ChevronRight
          data-testid={`expand-${e.id}`}
          className={cn(
            'text-soft size-4 transition-transform duration-200',
            expanded === e.id && 'rotate-90',
          )}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.admin.auditTitle}
        subtitle={strings.admin.auditSubtitle}
        actions={
          <Button variant="light" size="sm">
            <Download className="size-4" />
            {strings.common.export}
          </Button>
        }
      />

      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(e) => e.id}
          searchKeys={['action', 'target', 'actorName']}
          pageSize={12}
          onRowClick={(e) => setExpanded((id) => (id === e.id ? null : e.id))}
          toolbar={
            <>
              <FilterSelect
                label="Who"
                value={actor}
                options={[
                  { value: 'all', label: strings.common.all },
                  ...actors.map((a) => ({ value: a, label: a })),
                ]}
                onChange={setActor}
              />
              <FilterSelect
                label="Category"
                value={category}
                options={[
                  { value: 'all', label: strings.common.all },
                  ...CATEGORIES.map((c) => ({ value: c, label: c })),
                ]}
                onChange={setCategory}
              />
            </>
          }
        />

        {expanded && (
          <div className="bg-section-light rounded-panel mt-4 p-4 text-sm" data-testid="audit-detail">
            {auditEntries.find((e) => e.id === expanded)?.detail}
          </div>
        )}
      </Card>
    </>
  );
}
