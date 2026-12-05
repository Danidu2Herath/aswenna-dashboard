import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { batteryChip, batteryLabel, batteryState, isSilent } from '@/lib/battery';
import { deviceTypeLabel } from '@/lib/device';
import { visibleFarmer } from '@/lib/consent';
import { formatRelative } from '@/lib/format';
import { landById, userById } from '@/mock';
import { useOfficerArea } from './useOfficerArea';
import { strings } from '@/strings';
import type { Device } from '@/types';
import { BatteryWarning, Cpu, WifiOff } from 'lucide-react';

export default function OfficerDeviceHealth() {
  const { devices } = useOfficerArea();
  const live = devices.filter((d) => d.lifecycle === 'activated');
  const [reporting, setReporting] = useState('all');
  const [battery, setBattery] = useState('all');
  const rows = live.filter((device) =>
    (reporting === 'all' || isSilent(device.lastSeen) === (reporting === 'silent')) &&
    (battery === 'all' || (batteryState(device.batteryPercent) !== 'ok') === (battery === 'attention')),
  );

  const columns: Column<Device>[] = [
    {
      key: 'serial',
      header: strings.common.device,
      sortable: true,
      render: (d) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{d.serial}</p>
          <p className="text-soft truncate text-xs">{deviceTypeLabel(d.type)}</p>
        </div>
      ),
    },
    {
      key: 'farmer',
      header: strings.common.farmer,
      render: (d) => {
        const u = userById(d.farmerId);
        return <span className="truncate">{u ? visibleFarmer(u).name : '—'}</span>;
      },
    },
    {
      key: 'land',
      header: strings.common.land,
      render: (d) => <span className="text-soft truncate">{landById(d.landId)?.name ?? '—'}</span>,
    },
    {
      key: 'battery',
      header: strings.common.battery,
      sortable: true,
      sortValue: (d) => d.batteryPercent,
      render: (d) => (
        <Chip
          variant={batteryChip[batteryState(d.batteryPercent)]}
          label={`${d.batteryPercent}% ${batteryLabel[batteryState(d.batteryPercent)]}`}
        />
      ),
    },
    {
      key: 'reporting',
      header: 'Reporting',
      render: (d) => (
        <Chip
          variant={isSilent(d.lastSeen) ? 'note' : 'live'}
          label={isSilent(d.lastSeen) ? strings.chips.silent : strings.chips.reporting}
        />
      ),
    },
    {
      key: 'lastSeen',
      header: strings.common.lastSeen,
      sortable: true,
      sortValue: (d) => d.lastSeen ?? '',
      render: (d) => (
        <span className="text-soft text-xs">
          {d.lastSeen ? formatRelative(d.lastSeen) : strings.common.never}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.officer.deviceHealthTitle}
        subtitle={strings.officer.deviceHealthSubtitle}
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard label="Devices in area" value={live.length} icon={Cpu} tone="tertiary" />
        <StatCard
          label="Weak batteries"
          value={live.filter((d) => batteryState(d.batteryPercent) !== 'ok').length}
          icon={BatteryWarning}
        />
        <StatCard
          label="Not reporting"
          value={live.filter((d) => isSilent(d.lastSeen)).length}
          icon={WifiOff}
        />
      </div>

      <Card className="mt-5">
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(d) => d.id}
          searchKeys={['serial']}
          searchValues={(device) => {
            const farmer = userById(device.farmerId);
            return [deviceTypeLabel(device.type), landById(device.landId)?.name, farmer ? visibleFarmer(farmer).name : null];
          }}
          toolbar={
            <>
              <FilterSelect label="Reporting" value={reporting} onChange={setReporting} options={[
                { value: 'all', label: 'All' },
                { value: 'reporting', label: strings.chips.reporting },
                { value: 'silent', label: 'Not reporting' },
              ]} />
              <FilterSelect label={strings.common.battery} value={battery} onChange={setBattery} options={[
                { value: 'all', label: 'All' },
                { value: 'ok', label: 'Healthy' },
                { value: 'attention', label: 'Needs attention' },
              ]} />
            </>
          }
          pageSize={10}
          emptyTitle={live.length ? 'No devices match these filters' : 'No devices in your area'}
        />
      </Card>
    </>
  );
}
