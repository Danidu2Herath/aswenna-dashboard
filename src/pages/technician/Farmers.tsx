import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { UserPlus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Toast, useToast } from '@/components/ui/Toast';
import { SelectField, TextField } from '@/components/ui/Form';
import { DataTable, type Column } from '@/components/data/DataTable';
import { accountChip, accountLabel } from '@/lib/device';
import { formatRelative } from '@/lib/format';
import { useRole } from '@/auth/RoleContext';
import { addUser, areaById, areas, devices, farmersOnly, lands, useStore } from '@/mock';
import { strings } from '@/strings';
import type { User } from '@/types';

export default function TechnicianFarmers() {
  const { user } = useRole();
  const navigate = useNavigate();
  const toast = useToast();
  const version = useStore();
  const [adding, setAdding] = useState(false);

  const rows = useMemo(() => {
    const mine = new Set(
      devices.filter((d) => d.installedById === user.id).map((d) => d.farmerId),
    );
    return farmersOnly.filter((f) => mine.has(f.id) || f.areaId === user.areaId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, user.areaId, version]);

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
          <Button size="sm" onClick={() => setAdding(true)}>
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

      {adding && (
        <AddFarmerModal
          onClose={() => setAdding(false)}
          onSave={(input) => {
            const created = addUser({ ...input, role: 'farmer', email: null }, user);
            toast.show(`${created.name} added`);
            setAdding(false);
          }}
        />
      )}
      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}

function AddFarmerModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (input: { name: string; phone: string; areaId: string; organisation: string | null }) => void;
}) {
  const { user } = useRole();
  const mine = areas.filter((a) => a.technicianIds.includes(user.id));
  const options = (mine.length > 0 ? mine : areas).map((a) => ({ value: a.id, label: a.name }));
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [areaId, setAreaId] = useState(user.areaId ?? options[0]?.value ?? '');
  const [touched, setTouched] = useState(false);

  const errors = {
    name: name.trim() ? '' : 'Enter the farmer’s name',
    phone: /^\+?[\d\s-]{9,}$/.test(phone.trim()) ? '' : 'Enter a phone number, e.g. +94 77 123 4567',
  };
  const valid = !errors.name && !errors.phone && areaId !== '';

  function submit() {
    setTouched(true);
    if (!valid) return;
    onSave({
      name: name.trim(),
      phone: phone.trim(),
      areaId,
      organisation: areaById(areaId)?.organisation ?? null,
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={strings.technician.addFarmer}
      footer={
        <>
          <Button variant="light" size="sm" onClick={onClose}>
            {strings.common.cancel}
          </Button>
          <Button size="sm" onClick={submit}>
            {strings.technician.addFarmer}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={touched ? errors.name : ''} />
        <TextField label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} error={touched ? errors.phone : ''} />
        <SelectField label={strings.common.area} value={areaId} onChange={(e) => setAreaId(e.target.value)} options={options} />
        <p className="text-soft text-xs">
          The farmer confirms data-sharing consent themselves when they first open the app.
        </p>
      </div>
    </Modal>
  );
}
