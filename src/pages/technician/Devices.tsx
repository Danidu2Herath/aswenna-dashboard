import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { BatteryWarning, Cpu, WifiOff } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { batteryChip, batteryLabel, batteryState, isSilent } from '@/lib/battery';
import { deviceTypeLabel } from '@/lib/device';
import { formatRelative } from '@/lib/format';
import { useRole } from '@/auth/RoleContext';
import { devices, landById, userById } from '@/mock';
import { strings } from '@/strings';
import type { Device } from '@/types';

export function useMyDevices(): Device[] {
  const { user } = useRole();
  return useMemo(
    () => devices.filter((d) => d.installedById === user.id && d.lifecycle !== 'retired'),
    [user.id],
  );
}

export default function TechnicianDevices() {
  const mine = useMyDevices();
  const navigate = useNavigate();
  const [health, setHealth] = useState('all');

  const rows = useMemo(() => {
    if (health === 'all') return mine;
    if (health === 'silent') return mine.filter((d) => isSilent(d.lastSeen));
    return mine.filter((d) => batteryState(d.batteryPercent) === health);
  }, [mine, health]);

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
      render: (d) => <span className="truncate">{userById(d.farmerId)?.name ?? '—'}</span>,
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
        <span className="flex items-center gap-2">
          <span className="tabular w-9 text-sm">{d.batteryPercent}%</span>
          <Chip
            variant={batteryChip[batteryState(d.batteryPercent)]}
            label={batteryLabel[batteryState(d.batteryPercent)]}
          />
        </span>
      ),
    },
    {
      key: 'reporting',
      header: 'Reporting',
      render: (d) =>
        isSilent(d.lastSeen) ? (
          <Chip variant="note" label={strings.chips.silent} />
        ) : (
          <Chip variant="live" label={strings.chips.reporting} />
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

  const critical = mine.filter((d) => batteryState(d.batteryPercent) === 'critical').length;
  const silent = mine.filter((d) => isSilent(d.lastSeen)).length;

  return (
    <>
      <PageHeader title={strings.technician.devicesTitle} subtitle={strings.technician.devicesSubtitle} />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard label="Devices installed" value={mine.length} icon={Cpu} tone="tertiary" />
        <StatCard label="Critical batteries" value={critical} icon={BatteryWarning} />
        <StatCard label="Not reporting" value={silent} icon={WifiOff} />
      </div>

      <Card className="mt-5">
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(d) => d.id}
          searchKeys={['serial']}
          searchValues={(device) => [
            deviceTypeLabel(device.type),
            userById(device.farmerId)?.name,
            landById(device.landId)?.name,
          ]}
          pageSize={10}
          onRowClick={(d) => navigate(`/technician/devices/${d.id}`)}
          emptyTitle={strings.technician.devicesEmpty}
          toolbar={
            <FilterSelect
              label="Health"
              value={health}
              options={[
                { value: 'all', label: strings.common.all },
                { value: 'critical', label: strings.chips.critical },
                { value: 'low', label: strings.chips.low },
                { value: 'silent', label: strings.chips.silent },
              ]}
              onChange={setHealth}
            />
          }
        />
      </Card>
    </>
  );
}
