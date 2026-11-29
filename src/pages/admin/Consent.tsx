import { useMemo, useState } from 'react';
import { ShieldCheck, ShieldOff } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { formatDate, formatRelative } from '@/lib/format';
import { areaById, farmersOnly } from '@/mock';
import { strings } from '@/strings';
import type { User } from '@/types';

/** A small set of standing export / deletion requests, as the PDPA requires us to track. */
const REQUESTS = [
  { id: 'req-1', farmerId: 'user-farmer-3', kind: 'Data export', raisedAt: '2026-11-21T08:00:00Z', state: 'open' },
  { id: 'req-2', farmerId: 'user-farmer-10', kind: 'Deletion', raisedAt: '2026-11-18T08:00:00Z', state: 'open' },
  { id: 'req-3', farmerId: 'user-farmer-18', kind: 'Data export', raisedAt: '2026-11-04T08:00:00Z', state: 'completed' },
] as const;

export default function AdminConsent() {
  const [state, setState] = useState('all');

  const rows = useMemo(
    () =>
      farmersOnly.filter((f) =>
        state === 'all' ? true : state === 'given' ? f.consentGiven : !f.consentGiven,
      ),
    [state],
  );

  const given = farmersOnly.filter((f) => f.consentGiven).length;
  const withheld = farmersOnly.length - given;

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: strings.common.farmer,
      sortable: true,
      render: (f) => (
        <span className="flex items-center gap-2.5">
          <Avatar name={f.name} size="sm" />
          <span className="truncate font-medium">{f.name}</span>
        </span>
      ),
    },
    { key: 'area', header: strings.common.area, render: (f) => areaById(f.areaId)?.name ?? '—' },
    {
      key: 'consentGiven',
      header: 'Data sharing',
      sortable: true,
      sortValue: (f) => (f.consentGiven ? 1 : 0),
      render: (f) => (
        <Chip
          variant={f.consentGiven ? 'live' : 'note'}
          label={f.consentGiven ? 'Consent given' : strings.officer.consentNotGiven}
        />
      ),
    },
    {
      key: 'consentUpdatedAt',
      header: 'Last updated',
      sortable: true,
      sortValue: (f) => f.consentUpdatedAt ?? '',
      render: (f) => <span className="text-soft">{formatDate(f.consentUpdatedAt)}</span>,
    },
  ];

  return (
    <>
      <PageHeader title={strings.admin.consentTitle} subtitle={strings.admin.consentSubtitle} />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard label="Consent given" value={given} icon={ShieldCheck} tone="tertiary" />
        <StatCard label="Consent withheld" value={withheld} icon={ShieldOff} />
        <StatCard
          label="Open data requests"
          value={REQUESTS.filter((r) => r.state === 'open').length}
          icon={ShieldCheck}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <DataTable
            rows={rows}
            columns={columns}
            getRowId={(f) => f.id}
            searchKeys={['name']}
            pageSize={8}
            toolbar={
              <FilterSelect
                label="Consent"
                value={state}
                options={[
                  { value: 'all', label: strings.common.all },
                  { value: 'given', label: 'Given' },
                  { value: 'withheld', label: 'Withheld' },
                ]}
                onChange={setState}
              />
            }
          />
        </Card>

        <Card>
          <CardHeader title="Export & deletion requests" />
          <div className="flex flex-col gap-3">
            {REQUESTS.map((r) => (
              <div
                key={r.id}
                className="border-card-line rounded-panel flex items-center justify-between gap-3 border p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{r.kind}</p>
                  <p className="text-soft truncate text-xs">
                    {farmersOnly.find((f) => f.id === r.farmerId)?.name} · {formatRelative(r.raisedAt)}
                  </p>
                </div>
                {r.state === 'open' ? (
                  <Button size="sm" variant="light">
                    Action
                  </Button>
                ) : (
                  <Chip variant="neutral" label="Completed" />
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
