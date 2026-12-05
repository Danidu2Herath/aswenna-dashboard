import { useMemo, useState } from 'react';
import { Boxes, PackagePlus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Toast, useToast } from '@/components/ui/Toast';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { deviceTypeLabel, lifecycleChip, lifecycleLabel } from '@/lib/device';
import { formatDate } from '@/lib/format';
import { SelectField } from '@/components/ui/Form';
import { useRole } from '@/auth/RoleContext';
import { areaById, devices, landById, registerDevices, serialPrefix, useStore, userById } from '@/mock';
import { strings } from '@/strings';
import type { Device, DeviceLifecycle, DeviceType } from '@/types';

const LIFECYCLES: DeviceLifecycle[] = ['in-stock', 'activated', 'faulty', 'retired'];
const TYPES: DeviceType[] = ['soil-node', 'weather-station', 'handheld-probe', 'gateway'];

export default function AdminDeviceInventory() {
  const [lifecycle, setLifecycle] = useState('all');
  const [type, setType] = useState('all');
  const [open, setOpen] = useState(false);
  const [serials, setSerials] = useState('');
  const [newType, setNewType] = useState<DeviceType>('soil-node');
  const toast = useToast();
  const { user: actor } = useRole();
  const version = useStore();

  const rows = useMemo(
    () =>
      devices.filter(
        (d) =>
          (lifecycle === 'all' || d.lifecycle === lifecycle) && (type === 'all' || d.type === type),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lifecycle, type, version],
  );

  const counts = LIFECYCLES.map((l) => ({
    lifecycle: l,
    count: devices.filter((d) => d.lifecycle === l).length,
  }));

  const columns: Column<Device>[] = [
    {
      key: 'serial',
      header: strings.common.serial,
      sortable: true,
      render: (d) => <span className="font-medium">{d.serial}</span>,
    },
    { key: 'type', header: strings.common.type, sortable: true, render: (d) => deviceTypeLabel(d.type) },
    {
      key: 'lifecycle',
      header: strings.common.status,
      sortable: true,
      render: (d) => <Chip variant={lifecycleChip(d.lifecycle)} label={lifecycleLabel(d.lifecycle)} />,
    },
    {
      key: 'farmer',
      header: strings.common.farmer,
      render: (d) =>
        d.lifecycle === 'activated' || d.lifecycle === 'faulty' ? (
          <span>{userById(d.farmerId)?.name ?? '—'}</span>
        ) : (
          <span className="text-soft">—</span>
        ),
    },
    {
      key: 'land',
      header: strings.common.land,
      render: (d) =>
        d.landId ? (
          <span className="text-soft">{landById(d.landId)?.name}</span>
        ) : (
          <span className="text-soft">—</span>
        ),
    },
    {
      key: 'area',
      header: strings.common.area,
      render: (d) => <span className="text-soft">{areaById(d.areaId)?.name ?? '—'}</span>,
    },
    {
      key: 'installedAt',
      header: 'Installed',
      sortable: true,
      sortValue: (d) => d.installedAt ?? '',
      render: (d) => <span className="text-soft">{formatDate(d.installedAt)}</span>,
    },
  ];

  function register() {
    const { added, duplicates } = registerDevices(newType, serials.split('\n'), actor);
    if (duplicates.length > 0) {
      toast.show(
        `${added.length} added. Already in inventory: ${duplicates.slice(0, 3).join(', ')}${duplicates.length > 3 ? '…' : ''}`,
      );
    } else {
      toast.show(`${added.length} ${deviceTypeLabel(newType).toLowerCase()}${added.length === 1 ? '' : 's'} added to inventory`);
    }
    setOpen(false);
    setSerials('');
  }

  return (
    <>
      <PageHeader
        title={strings.admin.inventoryTitle}
        subtitle={strings.admin.inventorySubtitle}
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <PackagePlus className="size-4" />
            {strings.admin.registerDevices}
          </Button>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {counts.map(({ lifecycle: l, count }) => (
          <StatCard
            key={l}
            label={lifecycleLabel(l)}
            value={count}
            icon={Boxes}
            tone={l === 'activated' ? 'tertiary' : 'accent'}
          />
        ))}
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
          pageSize={12}
          emptyTitle="No devices match"
          toolbar={
            <>
              <FilterSelect
                label={strings.common.status}
                value={lifecycle}
                options={[
                  { value: 'all', label: strings.common.all },
                  ...LIFECYCLES.map((l) => ({ value: l, label: lifecycleLabel(l) })),
                ]}
                onChange={setLifecycle}
              />
              <FilterSelect
                label={strings.common.type}
                value={type}
                options={[
                  { value: 'all', label: strings.common.all },
                  ...TYPES.map((t) => ({ value: t, label: deviceTypeLabel(t) })),
                ]}
                onChange={setType}
              />
            </>
          }
        />
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={strings.admin.registerDevices}
        footer={
          <>
            <Button variant="light" size="sm" onClick={() => setOpen(false)}>
              {strings.common.cancel}
            </Button>
            <Button size="sm" onClick={register} disabled={!serials.trim()}>
              {strings.common.confirm}
            </Button>
          </>
        }
      >
        <div className="mb-4">
          <SelectField
            label="Device type"
            value={newType}
            onChange={(e) => setNewType(e.target.value as DeviceType)}
            options={TYPES.map((t) => ({ value: t, label: deviceTypeLabel(t) }))}
            hint={`Every serial below is registered as this type. Serials usually start ${serialPrefix(newType)}`}
          />
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-soft text-sm">{strings.admin.registerHint}</span>
          <textarea
            value={serials}
            onChange={(e) => setSerials(e.target.value)}
            rows={6}
            aria-label={strings.common.serial}
            placeholder={`${serialPrefix(newType)}2801\n${serialPrefix(newType)}2802`}
            className="bg-bg border-card-line focus:border-accent rounded-panel border px-4 py-3 font-mono text-sm outline-none"
          />
        </label>
      </Modal>

      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
