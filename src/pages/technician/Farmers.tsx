import { useState } from 'react';
import { useNavigate } from 'react-router';
import { UserPlus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Toast, useToast } from '@/components/ui/Toast';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { FarmerAccountForm } from './FarmerAccountForm';
import { accountChip, accountLabel } from '@/lib/device';
import { formatRelative } from '@/lib/format';
import { useRole } from '@/auth/RoleContext';
import { areaById, canManageFarmer, devices, farmersOnly, lands, technicianAreas, useStore } from '@/mock';
import { strings } from '@/strings';
import type { User } from '@/types';

export default function TechnicianFarmers() {
  const { user } = useRole();
  const navigate = useNavigate();
  const toast = useToast();
  useStore();
  const [adding, setAdding] = useState(false);

  const [status, setStatus] = useState('all');
  const [area, setArea] = useState('all');
  const scoped = farmersOnly.filter((farmer) => canManageFarmer(user, farmer));
  const areaOptions = [...new Set(scoped.flatMap((farmer) => farmer.areaId ? [farmer.areaId] : []))]
    .map((value) => ({ value, label: areaById(value)?.name ?? value }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const rows = scoped.filter((farmer) =>
    (status === 'all' || farmer.status === status) && (area === 'all' || farmer.areaId === area),
  );

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: strings.common.farmer,
      sortable: true,
      render: (f) => (
        <span className="flex items-center gap-2.5">
          <Avatar name={f.name} size="sm" />
          <span className="min-w-0">
            <span className="block truncate font-medium">{f.name}</span>
            <span className="text-soft block truncate text-xs">{f.phone}</span>
          </span>
        </span>
      ),
    },
    { key: 'area', header: strings.common.area, render: (f) => areaById(f.areaId)?.name ?? '—' },
    {
      key: 'lands',
      header: 'Plots',
      align: 'right',
      render: (f) => <span className="tabular">{lands.filter((l) => l.farmerId === f.id).length}</span>,
    },
    {
      key: 'devices',
      header: 'Devices',
      align: 'right',
      render: (f) => (
        <span className="tabular">{devices.filter((d) => d.farmerId === f.id).length}</span>
      ),
    },
    { key: 'tier', header: 'Tier', sortable: true, render: (f) => `Tier ${f.tier}` },
    {
      key: 'status',
      header: strings.common.status,
      render: (f) => <Chip variant={accountChip(f.status)} label={accountLabel(f.status)} />,
    },
    {
      key: 'lastActiveAt',
      header: 'Last active',
      sortable: true,
      sortValue: (f) => f.lastActiveAt ?? '',
      render: (f) => <span className="text-soft text-xs">{formatRelative(f.lastActiveAt)}</span>,
    },
    {
      key: 'actions', header: 'Actions',
      render: (farmer) => (
        <Button variant="light" size="sm" aria-label={`Manage ${farmer.name}`}
          onClick={() => navigate(`/technician/farmers/${farmer.id}`)}>
          Manage
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.technician.farmersTitle}
        subtitle={strings.technician.farmersSubtitle}
        actions={
          <Button size="sm" onClick={() => setAdding(true)} disabled={technicianAreas(user).length === 0}>
            <UserPlus className="size-4" />
            {strings.technician.addFarmer}
          </Button>
        }
      />
      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(f) => f.id}
          searchKeys={['name', 'phone', 'email']}
          pageSize={10}
          toolbar={
            <>
              <FilterSelect label={strings.common.area} value={area} onChange={setArea}
                options={[{ value: 'all', label: 'All' }, ...areaOptions]} />
              <FilterSelect label={strings.common.status} value={status} onChange={setStatus} options={[
                { value: 'all', label: 'All' },
                { value: 'active', label: accountLabel('active') },
                { value: 'deactivated', label: accountLabel('deactivated') },
              ]} />
            </>
          }
        />
      </Card>

      {adding && (
        <FarmerAccountForm
          onClose={() => setAdding(false)}
          onSaved={(name) => {
            toast.show(`${name} added`);
            setAdding(false);
          }}
        />
      )}
      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
