import { useMemo, useState } from 'react';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Modal } from '@/components/ui/Modal';
import { Toast, useToast } from '@/components/ui/Toast';
import { SelectField, TextField } from '@/components/ui/Form';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { accountChip, accountLabel } from '@/lib/device';
import { formatRelative } from '@/lib/format';
import { useRole } from '@/auth/RoleContext';
import { addUser, areaById, areas, removeUser, setUserStatus, updateUser, useStore, users } from '@/mock';
import type { UserInput } from '@/mock';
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
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<{ mode: 'add' } | { mode: 'edit'; user: User } | null>(null);
  const [removing, setRemoving] = useState<User | null>(null);
  const { user: actor } = useRole();
  const toast = useToast();
  const version = useStore();

  // The drawer reads the live record, so an edit or status change shows at once.
  const selected = users.find((u) => u.id === selectedId) ?? null;

  const rows = useMemo(
    () =>
      users.filter(
        (u) => (role === 'all' || u.role === role) && (status === 'all' || u.status === status),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [role, status, version],
  );

  function save(input: UserInput) {
    if (form?.mode === 'edit') {
      updateUser(form.user.id, input, actor);
      toast.show(`${input.name} updated`);
    } else {
      const created = addUser(input, actor);
      toast.show(`${created.name} added as ${strings.roles[created.role].toLowerCase()}`);
    }
    setForm(null);
  }

  function confirmRemove() {
    if (!removing) return;
    removeUser(removing.id, actor);
    toast.show(`${removing.name} removed`);
    setRemoving(null);
    setSelectedId(null);
  }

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
          <Button size="sm" onClick={() => setForm({ mode: 'add' })}>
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
          onRowClick={(u) => setSelectedId(u.id)}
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

      <Drawer open={selected !== null} onClose={() => setSelectedId(null)} title={selected?.name ?? ''}>
        {selected && (
          <UserDetail
            user={selected}
            isSelf={selected.id === actor.id}
            onEdit={() => setForm({ mode: 'edit', user: selected })}
            onToggle={() => {
              const next = selected.status === 'active' ? 'deactivated' : 'active';
              setUserStatus(selected.id, next, actor);
              toast.show(`${selected.name} ${next === 'active' ? 'reactivated' : 'deactivated'}`);
            }}
            onRemove={() => setRemoving(selected)}
          />
        )}
      </Drawer>

      {form && (
        <UserFormModal
          key={form.mode === 'edit' ? form.user.id : 'add'}
          initial={form.mode === 'edit' ? form.user : null}
          onClose={() => setForm(null)}
          onSave={save}
        />
      )}

      <Modal
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={strings.admin.removeUser}
        footer={
          <>
            <Button variant="light" size="sm" onClick={() => setRemoving(null)}>
              {strings.common.cancel}
            </Button>
            <Button variant="danger" size="sm" onClick={confirmRemove}>
              {strings.admin.removeUser}
            </Button>
          </>
        }
      >
        <p className="text-sm">
          Remove <strong>{removing?.name}</strong>? {strings.admin.removeUserConfirm}
        </p>
        {removing?.role === 'farmer' && (
          <p className="text-soft mt-2 text-sm">{strings.admin.removeFarmerNote}</p>
        )}
      </Modal>

      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}

function UserDetail({
  user,
  isSelf,
  onEdit,
  onToggle,
  onRemove,
}: {
  user: User;
  isSelf: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onRemove: () => void;
}) {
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

      <div className="flex flex-wrap gap-2.5">
        <Button size="sm" onClick={onEdit}>
          <Pencil className="size-4" />
          {strings.admin.editUser}
        </Button>
        {user.status === 'active' ? (
          <Button variant="ghost" size="sm" onClick={onToggle} disabled={isSelf}>
            {strings.common.deactivate}
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={onToggle}>
            {strings.common.reactivate}
          </Button>
        )}
        <Button variant="danger" size="sm" onClick={onRemove} disabled={isSelf}>
          <Trash2 className="size-4" />
          {strings.admin.removeUser}
        </Button>
      </div>
      {isSelf && <p className="text-soft text-xs">You cannot deactivate or remove your own account.</p>}
    </div>
  );
}

const ROLE_FORM_OPTIONS = (['farmer', 'technician', 'officer', 'admin'] as const).map((r) => ({
  value: r,
  label: strings.roles[r],
}));

function UserFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: User | null;
  onClose: () => void;
  onSave: (input: UserInput) => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [role, setRole] = useState<Role>(initial?.role ?? 'farmer');
  const [areaId, setAreaId] = useState(initial?.areaId ?? '');
  const [organisation, setOrganisation] = useState(initial?.organisation ?? '');
  const [touched, setTouched] = useState(false);

  const needsArea = role === 'farmer' || role === 'officer';
  const errors = {
    name: name.trim() ? '' : 'Enter a name',
    phone: /^\+?[\d\s-]{9,}$/.test(phone.trim()) ? '' : 'Enter a phone number, e.g. +94 77 123 4567',
    email: role !== 'farmer' && !email.trim() ? 'Staff need an email to sign in' : '',
    area: needsArea && !areaId ? 'Choose an area' : '',
  };
  const valid = Object.values(errors).every((e) => !e);
  const show = (key: keyof typeof errors) => (touched ? errors[key] : '');

  function submit() {
    setTouched(true);
    if (!valid) return;
    const area = areaById(areaId || null);
    onSave({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || null,
      role,
      areaId: areaId || null,
      organisation: organisation.trim() || area?.organisation || null,
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={initial ? strings.admin.editUser : strings.admin.addUser}
      footer={
        <>
          <Button variant="light" size="sm" onClick={onClose}>
            {strings.common.cancel}
          </Button>
          <Button size="sm" onClick={submit}>
            {initial ? strings.common.save : strings.admin.addUser}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={show('name')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} error={show('phone')} />
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={show('email')}
            hint={role === 'farmer' ? 'Optional for farmers' : undefined}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label={strings.common.role}
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            options={ROLE_FORM_OPTIONS}
          />
          <SelectField
            label={strings.common.area}
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            placeholder={needsArea ? 'Choose an area' : 'No area'}
            options={areas.map((a) => ({ value: a.id, label: a.name }))}
            error={show('area')}
          />
        </div>
        <TextField
          label="Organisation"
          value={organisation}
          onChange={(e) => setOrganisation(e.target.value)}
          hint="Defaults to the area's farmer organisation"
        />
      </div>
    </Modal>
  );
}
