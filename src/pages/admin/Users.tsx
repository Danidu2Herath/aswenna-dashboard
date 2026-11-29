import { useMemo, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { accountChip, accountLabel } from '@/lib/device';
import { formatRelative } from '@/lib/format';
import { areaById, users } from '@/mock';
import { strings } from '@/strings';
import type { Role, User } from '@/types';

const ROLE_OPTIONS = [
  { value: 'all', label: strings.common.all },
  { value: 'farmer', label: strings.roles.farmer },
  { value: 'technician', label: strings.roles.technician },
  { value: 'officer', label: strings.roles.officer },
  { value: 'admin', label: strings.roles.admin },
];

export default function AdminUsers() {
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState<User | null>(null);

  const rows = useMemo(
    () =>
      users.filter(
        (u) => (role === 'all' || u.role === role) && (status === 'all' || u.status === status),
      ),
    [role, status],
  );

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Name',
      sortable: true,
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar name={u.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium">{u.name}</p>
            <p className="text-soft truncate text-xs">{u.email ?? u.phone}</p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: strings.common.role, sortable: true, render: (u) => strings.roles[u.role] },
    {
      key: 'area',
      header: strings.common.area,
      render: (u) => areaById(u.areaId)?.name ?? '—',
    },
    {
      key: 'status',
      header: strings.common.status,
      sortable: true,
      render: (u) => <Chip variant={accountChip(u.status)} label={accountLabel(u.status)} />,
    },
    {
      key: 'lastActiveAt',
      header: 'Last active',
      sortable: true,
      sortValue: (u) => u.lastActiveAt ?? '',
      render: (u) => <span className="text-soft">{formatRelative(u.lastActiveAt)}</span>,
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.admin.usersTitle}
        subtitle={strings.admin.usersSubtitle}
        actions={
          <Button size="sm">
            <UserPlus className="size-4" />
            {strings.admin.addUser}
          </Button>
        }
      />

      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(u) => u.id}
          searchKeys={['name', 'phone']}
          pageSize={10}
          onRowClick={setSelected}
          toolbar={
            <>
              <FilterSelect label={strings.common.role} value={role} options={ROLE_OPTIONS} onChange={setRole} />
              <FilterSelect
                label={strings.common.status}
                value={status}
                options={[
                  { value: 'all', label: strings.common.all },
                  { value: 'active', label: strings.chips.active },
                  { value: 'deactivated', label: strings.chips.deactivated },
                ]}
                onChange={setStatus}
              />
            </>
          }
        />
      </Card>

      <Drawer open={selected !== null} onClose={() => setSelected(null)} title={selected?.name ?? ''}>
        {selected && <UserDetail user={selected} />}
      </Drawer>
    </>
  );
}

function UserDetail({ user }: { user: User }) {
  const area = areaById(user.areaId);
  const fields: Array<[string, string]> = [
    [strings.common.role, strings.roles[user.role as Role]],
    ['Phone', user.phone],
    ['Email', user.email ?? '—'],
    [strings.common.area, area?.name ?? '—'],
    ['Organisation', user.organisation ?? '—'],
    ['Consent', user.consentGiven ? 'Given' : 'Not given'],
    ['Last active', formatRelative(user.lastActiveAt)],
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <Avatar name={user.name} size="lg" />
        <Chip variant={accountChip(user.status)} label={accountLabel(user.status)} />
      </div>

      <dl className="flex flex-col gap-3 text-sm">
        {fields.map(([k, v]) => (
          <div key={k} className="border-card-line flex items-center justify-between gap-4 border-b pb-2.5">
            <dt className="text-soft">{k}</dt>
            <dd className="truncate font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="flex gap-2.5">
        <Button variant="light" size="sm">
          {strings.common.save}
        </Button>
        {user.status === 'active' ? (
          <Button variant="danger" size="sm">
            {strings.common.deactivate}
          </Button>
        ) : (
          <Button variant="ghost" size="sm">
            {strings.common.reactivate}
          </Button>
        )}
      </div>
    </div>
  );
}
