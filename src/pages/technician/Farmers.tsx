import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { UserPlus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { DataTable, type Column } from '@/components/data/DataTable';
import { accountChip, accountLabel } from '@/lib/device';
import { formatRelative } from '@/lib/format';
import { useRole } from '@/auth/RoleContext';
import { areaById, devices, farmersOnly, lands } from '@/mock';
import { strings } from '@/strings';
import type { User } from '@/types';

export default function TechnicianFarmers() {
  const { user } = useRole();
  const navigate = useNavigate();

  const rows = useMemo(() => {
    const mine = new Set(
      devices.filter((d) => d.installedById === user.id).map((d) => d.farmerId),
    );
    return farmersOnly.filter((f) => mine.has(f.id) || f.areaId === user.areaId);
  }, [user.id, user.areaId]);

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
  ];

  return (
    <>
      <PageHeader
        title={strings.technician.farmersTitle}
        subtitle={strings.technician.farmersSubtitle}
        actions={
          <Button size="sm">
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
          searchKeys={['name', 'phone']}
          pageSize={10}
          onRowClick={(f) => navigate(`/technician/farmers/${f.id}`)}
        />
      </Card>
    </>
  );
}
