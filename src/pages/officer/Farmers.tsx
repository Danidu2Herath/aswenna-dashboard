import { useMemo, useState } from 'react';
import { ShieldOff } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { Drawer } from '@/components/ui/Drawer';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { visibleFarmer } from '@/lib/consent';
import { isFallingBehind, stageLabel } from '@/lib/cultivation';
import { formatRelative } from '@/lib/format';
import { cultivationsForLand, lands } from '@/mock';
import { useOfficerArea } from './useOfficerArea';
import { cropLabel } from '@/lib/labels';
import { strings } from '@/strings';
import type { User } from '@/types';

export default function OfficerFarmers() {
  const { farmers } = useOfficerArea();
  const [selected, setSelected] = useState<User | null>(null);
  const [consent, setConsent] = useState('all');
  const rows = farmers.filter((farmer) => consent === 'all' || farmer.consentGiven === (consent === 'given'));

  const columns: Column<User>[] = useMemo(
    () => [
      {
        key: 'name',
        header: strings.common.farmer,
        sortable: true,
        sortValue: (f) => visibleFarmer(f).name,
        render: (f) => {
          const v = visibleFarmer(f);
          return (
            <span className="flex items-center gap-2.5">
              <Avatar name={v.name} size="sm" />
              <span className="min-w-0">
                <span className="block truncate font-medium">{v.name}</span>
                <span className="text-soft block truncate text-xs">{v.phone ?? '—'}</span>
              </span>
            </span>
          );
        },
      },
      {
        key: 'plots',
        header: 'Plots',
        align: 'right',
        render: (f) => (
          <span className="tabular">{lands.filter((l) => l.farmerId === f.id).length}</span>
        ),
      },
      { key: 'tier', header: 'Tier', sortable: true, render: (f) => `Tier ${f.tier}` },
      {
        key: 'consent',
        header: 'Data sharing',
        sortable: true,
        sortValue: (f) => (f.consentGiven ? 1 : 0),
        render: (f) =>
          f.consentGiven ? (
            <Chip variant="live" label="Consent given" />
          ) : (
            <Chip variant="note" label={strings.officer.consentNotGiven} />
          ),
      },
      {
        key: 'lastActiveAt',
        header: 'Last active',
        sortable: true,
        sortValue: (f) => f.consentGiven ? (f.lastActiveAt ?? '') : '',
        render: (f) =>
          f.consentGiven ? (
            <span className="text-soft text-xs">{formatRelative(f.lastActiveAt)}</span>
          ) : (
            <span className="text-soft text-xs">—</span>
          ),
      },
    ],
    [],
  );

  return (
    <>
      <PageHeader title={strings.officer.farmersTitle} subtitle={strings.officer.farmersSubtitle} />

      <Card>
        <DataTable
          rows={rows}
          searchValues={(farmer) => {
            const visible = visibleFarmer(farmer);
            return [visible.name, visible.phone];
          }}
          toolbar={<FilterSelect label="Data sharing" value={consent} onChange={setConsent} options={[
            { value: 'all', label: 'All' },
            { value: 'given', label: 'Consent given' },
            { value: 'withheld', label: strings.officer.consentNotGiven },
          ]} />}
          columns={columns}
          getRowId={(f) => f.id}
          pageSize={10}
          onRowClick={setSelected}
          emptyTitle="No farmers in your area"
        />
      </Card>

      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? visibleFarmer(selected).name : ''}
      >
        {selected && <FarmerPanel farmer={selected} />}
      </Drawer>
    </>
  );
}

function FarmerPanel({ farmer }: { farmer: User }) {
  const v = visibleFarmer(farmer);
  const plots = lands.filter((l) => l.farmerId === farmer.id);

  return (
    <div className="flex flex-col gap-5">
      {!v.consented && (
        <div className="border-card-line bg-section-light rounded-panel flex items-start gap-3 border p-4">
          <ShieldOff className="text-tertiary mt-0.5 size-5 shrink-0" />
          <div>
            <p className="text-sm font-medium">{strings.officer.consentNotGiven}</p>
            <p className="text-soft mt-1 text-xs">{strings.officer.consentHint}</p>
          </div>
        </div>
      )}

      <dl className="flex flex-col gap-3 text-sm">
        {[
          ['Phone', v.phone ?? strings.officer.consentNotGiven],
          ['Tier', `Tier ${farmer.tier}`],
          ['Plots', String(plots.length)],
          ['Last active', v.consented ? formatRelative(farmer.lastActiveAt) : '—'],
        ].map(([k, val]) => (
          <div key={k} className="border-card-line flex justify-between gap-4 border-b pb-2.5">
            <dt className="text-soft">{k}</dt>
            <dd className="truncate font-medium">{val}</dd>
          </div>
        ))}
      </dl>

      <div>
        <p className="text-tertiary mb-2 text-xs font-semibold tracking-[0.08em] uppercase">Plots</p>
        <ul className="flex flex-col gap-2.5">
          {plots.map((l) => {
            const c = cultivationsForLand(l.id)[0];
            return (
              <li key={l.id} className="border-card-line rounded-panel border p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-medium">{l.name}</p>
                  {c && isFallingBehind(c) && <Chip variant="note" label={strings.officer.fallingBehind} />}
                </div>
                <p className="text-soft mt-1 truncate text-xs">
                  {l.hectares} ha{c ? ` · ${cropLabel(c.crop)} · ${stageLabel(c.stage)}` : ''}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
