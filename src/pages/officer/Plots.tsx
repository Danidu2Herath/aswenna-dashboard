import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { isFallingBehind, STAGES, stageLabel } from '@/lib/cultivation';
import { visibleFarmer } from '@/lib/consent';
import { formatDate, formatRelative } from '@/lib/format';
import { landById, userById } from '@/mock';
import { useOfficerArea } from './useOfficerArea';
import { cropLabel, cropOptions } from '@/lib/labels';
import { strings } from '@/strings';
import type { Cultivation } from '@/types';

export default function OfficerPlots() {
  const { cultivations } = useOfficerArea();
  const [crop, setCrop] = useState('all');
  const [behindOnly, setBehindOnly] = useState('all');

  const rows = useMemo(
    () =>
      cultivations.filter(
        (c) =>
          (crop === 'all' || c.crop === crop) &&
          (behindOnly === 'all' || isFallingBehind(c)),
      ),
    [cultivations, crop, behindOnly],
  );

  const columns: Column<Cultivation>[] = [
    {
      key: 'land',
      header: strings.common.land,
      sortable: true,
      sortValue: (c) => landById(c.landId)?.name ?? '',
      render: (c) => {
        const land = landById(c.landId)!;
        const farmer = visibleFarmer(userById(land.farmerId)!);
        return (
          <div className="min-w-0">
            <p className="truncate font-medium">{land.name}</p>
            <p className="text-soft truncate text-xs">
              {farmer.name} · {land.hectares} ha
            </p>
          </div>
        );
      },
    },
    { key: 'crop', header: strings.common.crop, sortable: true, render: (c) => cropLabel(c.crop) },
    {
      key: 'stage',
      header: strings.common.stage,
      sortable: true,
      render: (c) => <Chip variant="planned" label={stageLabel(c.stage)} />,
    },
    {
      key: 'plantedOn',
      header: 'Planted',
      sortable: true,
      render: (c) => <span className="text-soft text-xs">{formatDate(c.plantedOn)}</span>,
    },
    {
      key: 'health',
      header: 'Crop health vs expected',
      sortable: true,
      sortValue: (c) => c.cropHealthIndex - c.expectedHealthIndex,
      render: (c) => (
        <span className="flex items-center gap-2.5">
          <span className="w-24">
            <ProgressBar
              value={c.cropHealthIndex * 100}
              tone={c.cropHealthIndex < c.expectedHealthIndex ? 'danger' : 'success'}
            />
          </span>
          <span className="tabular text-xs">
            {c.cropHealthIndex.toFixed(2)} / {c.expectedHealthIndex.toFixed(2)}
          </span>
        </span>
      ),
    },
    {
      key: 'satellite',
      header: 'Satellite',
      render: (c) =>
        c.lastSatelliteReading ? (
          <span className="text-soft text-xs">{formatRelative(c.lastSatelliteReading)}</span>
        ) : (
          <Chip variant="estimated" label="Cloud cover" />
        ),
    },
    {
      key: 'status',
      header: strings.common.status,
      render: (c) =>
        isFallingBehind(c) ? (
          <Chip variant="note" label={strings.officer.fallingBehind} />
        ) : (
          <Chip variant="live" label="On track" />
        ),
    },
  ];

  return (
    <>
      <PageHeader title={strings.officer.plotsTitle} subtitle="Every cultivation in your area" />
      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(c) => c.id}
          searchValues={(c) => {
            const land = landById(c.landId);
            const farmer = userById(land?.farmerId ?? null);
            return [land?.name, farmer ? visibleFarmer(farmer).name : null, cropLabel(c.crop)];
          }}
          pageSize={10}
          toolbar={
            <>
              <FilterSelect
                label={strings.common.crop}
                value={crop}
                options={[
                  { value: 'all', label: strings.common.all },
                  ...cropOptions,
                ]}
                onChange={setCrop}
              />
              <FilterSelect
                label={strings.common.status}
                value={behindOnly}
                options={[
                  { value: 'all', label: strings.common.all },
                  { value: 'behind', label: strings.officer.fallingBehindOnly },
                ]}
                onChange={setBehindOnly}
              />
            </>
          }
          emptyTitle="No cultivations in your area"
        />
      </Card>
      <p className="text-soft mt-3 text-xs">
        {STAGES.length} growth stages tracked per crop template.
      </p>
    </>
  );
}
