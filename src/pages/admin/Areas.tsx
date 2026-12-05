import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { SearchInput } from '@/components/data/SearchInput';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Modal } from '@/components/ui/Modal';
import { Toast, useToast } from '@/components/ui/Toast';
import { CheckPills, SelectField, TextField } from '@/components/ui/Form';
import { batteryChip, batteryLabel, batteryState } from '@/lib/battery';
import { stageLabel } from '@/lib/cultivation';
import { accountChip, accountLabel, deviceTypeLabel } from '@/lib/device';
import { formatDate, formatRelative } from '@/lib/format';
import { cropLabel } from '@/lib/labels';
import { useRole } from '@/auth/RoleContext';
import {
  addArea,
  areas,
  cultivationsForLand,
  devices,
  lands,
  updateArea,
  useStore,
  userById,
  users,
} from '@/mock';
import type { AreaInput } from '@/mock';
import { strings } from '@/strings';
import type { Area, User } from '@/types';

export default function AdminAreas() {
  useStore();
  const { user: actor } = useRole();
  const toast = useToast();
  const [form, setForm] = useState<{ mode: 'add' } | { mode: 'edit'; area: Area } | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);

  const [district, setDistrict] = useState('all');
  const [coverage, setCoverage] = useState('all');
  const viewingArea = areas.find((a) => a.id === viewing) ?? null;

  const counts = new Map(areas.map((area) => [area.id, { farmers: 0, plots: 0, devices: 0 }]));
  for (const farmer of users) {
    const area = farmer.role === 'farmer' && farmer.areaId ? counts.get(farmer.areaId) : null;
    if (area) area.farmers += 1;
  }
  for (const plot of lands) {
    const area = counts.get(plot.areaId);
    if (area) area.plots += 1;
  }
  for (const device of devices) {
    const area = device.areaId ? counts.get(device.areaId) : null;
    if (area) area.devices += 1;
  }

  const rows = areas.map((area) => ({
    ...area,
    ...counts.get(area.id)!,
    officerName: userById(area.officerId)?.name ?? '',
    technicianNames: area.technicianIds.map((id) => userById(id)?.name).filter(Boolean).join(', '),
  })).filter((area) =>
    (district === 'all' || area.district === district) &&
    (coverage === 'all' || Boolean(area.officerName) === (coverage === 'covered')),
  );

  const columns: Column<(typeof rows)[number]>[] = [
    {
      key: 'name', header: 'Area', sortable: true,
      render: (area) => <span className="font-medium">{area.name}</span>,
    },
    { key: 'district', header: 'District', sortable: true, render: (area) => area.district },
    { key: 'organisation', header: 'Organisation', sortable: true, render: (area) => area.organisation },
    {
      key: 'officerName', header: strings.roles.officer, sortable: true,
      render: (area) => area.officerName || <Chip variant="note" label="Unassigned" />,
    },
    {
      key: 'technicians', header: 'Technicians', sortable: true,
      sortValue: (area) => area.technicianIds.length,
      render: (area) => area.technicianNames || '—',
    },
    {
      key: 'farmers', header: 'Farmers', sortable: true, sortValue: (area) => area.farmers,
      render: (area) => (
        <button type="button" className="text-accent-text font-medium" aria-label={`View farmers in ${area.name}`}
          onClick={() => setViewing(area.id)}>
          {area.farmers}
        </button>
      ),
    },
    { key: 'plots', header: 'Plots', sortable: true, sortValue: (area) => area.plots, render: (area) => area.plots },
    { key: 'devices', header: 'Devices', sortable: true, sortValue: (area) => area.devices, render: (area) => area.devices },
    {
      key: 'actions', header: 'Actions',
      render: (area) => (
        <Button size="sm" variant="light" aria-label={`Edit ${area.name}`} onClick={() => setForm({ mode: 'edit', area })}>
          Edit
        </Button>
      ),
    },
  ];

  function save(input: AreaInput) {
    if (form?.mode === 'edit') {
      updateArea(form.area.id, input, actor);
      toast.show(`${input.name} updated`);
    } else {
      addArea(input, actor);
      toast.show(`${input.name} added`);
    }
    setForm(null);
  }

  return (
    <>
      <PageHeader
        title={strings.admin.areasTitle}
        subtitle={strings.admin.areasSubtitle}
        actions={
          <Button size="sm" onClick={() => setForm({ mode: 'add' })}>
            <Plus className="size-4" />
            Add area
          </Button>
        }
      />

      <Card>
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(area) => area.id}
          searchKeys={['name', 'district', 'organisation', 'officerName', 'technicianNames']}
          pageSize={15}
          toolbar={
            <>
              <FilterSelect label="District" value={district} onChange={setDistrict} options={[
                { value: 'all', label: 'All' },
                ...[...new Set(areas.map((area) => area.district))].sort().map((value) => ({ value, label: value })),
              ]} />
              <FilterSelect label="Officer coverage" value={coverage} onChange={setCoverage} options={[
                { value: 'all', label: 'All' },
                { value: 'covered', label: 'Assigned' },
                { value: 'unassigned', label: 'Unassigned' },
              ]} />
            </>
          }
          emptyDescription="Try a different district, assignment filter, or search term."
        />
      </Card>

      {form && (
        <AreaFormModal
          key={form.mode === 'edit' ? form.area.id : 'add'}
          initial={form.mode === 'edit' ? form.area : null}
          onClose={() => setForm(null)}
          onSave={save}
        />
      )}

      <Drawer open={viewingArea !== null} onClose={() => setViewing(null)} title={viewingArea?.name ?? ''}>
        {viewingArea && <AreaFarmers area={viewingArea} />}
      </Drawer>

      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}

function AreaFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: Area | null;
  onClose: () => void;
  onSave: (input: AreaInput) => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [district, setDistrict] = useState(initial?.district ?? '');
  const [organisation, setOrganisation] = useState(initial?.organisation ?? '');
  const [officerId, setOfficerId] = useState(initial?.officerId ?? '');
  const [technicianIds, setTechnicianIds] = useState(initial?.technicianIds ?? []);
  const [touched, setTouched] = useState(false);
  const officerOptions = users.filter((entry) =>
    entry.role === 'officer' && (entry.status === 'active' || entry.id === initial?.officerId),
  );
  const technicianOptions = users.filter((entry) =>
    entry.role === 'technician' && (entry.status === 'active' || initial?.technicianIds.includes(entry.id)),
  );

  const errors = {
    name: name.trim() ? '' : 'Enter the area name',
    district: district.trim() ? '' : 'Enter the district',
    organisation: organisation.trim() ? '' : 'Enter the farmer organisation',
  };
  const valid = Object.values(errors).every((e) => !e);
  const show = (k: keyof typeof errors) => (touched ? errors[k] : '');

  function submit() {
    setTouched(true);
    if (!valid) return;
    onSave({
      name: name.trim(),
      district: district.trim(),
      organisation: organisation.trim(),
      officerId: officerId || null,
      technicianIds,
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={initial ? `Edit ${initial.name}` : 'Add area'}
      footer={
        <>
          <Button variant="light" size="sm" onClick={onClose}>
            {strings.common.cancel}
          </Button>
          <Button size="sm" onClick={submit}>
            {initial ? strings.common.save : 'Add area'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Area name" value={name} onChange={(e) => setName(e.target.value)} error={show('name')} />
          <TextField
            label="District"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            error={show('district')}
          />
        </div>
        <TextField
          label="Farmer organisation"
          value={organisation}
          onChange={(e) => setOrganisation(e.target.value)}
          error={show('organisation')}
        />
        <SelectField
          label={strings.roles.officer}
          value={officerId}
          onChange={(e) => setOfficerId(e.target.value)}
          placeholder="Unassigned"
          options={officerOptions.map((o) => ({ value: o.id, label: o.name }))}
        />
        <CheckPills
          legend="Technicians (one or more)"
          value={technicianIds}
          onChange={setTechnicianIds}
          options={technicianOptions.map((t) => ({ value: t.id, label: t.name }))}
        />
      </div>
    </Modal>
  );
}

function AreaFarmers({ area }: { area: Area }) {
  const [farmerId, setFarmerId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const farmers = users.filter((u) => u.role === 'farmer' && u.areaId === area.id);
  const matches = farmers.filter((f) =>
    `${f.name} ${f.phone}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const farmer = farmers.find((f) => f.id === farmerId) ?? null;

  if (farmer) return <FarmerProfile farmer={farmer} onBack={() => setFarmerId(null)} />;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-soft text-sm">
        {farmers.length} farmer{farmers.length === 1 ? '' : 's'} in {area.name}. Select one for details.
      </p>
      {farmers.length > 0 && <SearchInput value={query} onChange={setQuery} placeholder="Search farmers" />}
      {matches.length === 0 && (
        <p className="text-soft text-sm">{farmers.length ? 'No farmers match your search.' : 'No farmers in this area yet.'}</p>
      )}
      <ul className="flex flex-col gap-1.5">
        {matches.map((f) => (
          <li key={f.id}>
            <button
              onClick={() => setFarmerId(f.id)}
              className="hover:bg-raised flex w-full items-center gap-3 rounded-panel px-3 py-2.5 text-left transition-colors duration-200"
            >
              <Avatar name={f.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{f.name}</span>
                <span className="text-soft block truncate text-xs">{f.phone}</span>
              </span>
              <Chip variant={accountChip(f.status)} label={accountLabel(f.status)} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FarmerProfile({ farmer, onBack }: { farmer: User; onBack: () => void }) {
  const farmerLands = lands.filter((l) => l.farmerId === farmer.id);
  const farmerDevices = devices.filter((d) => d.farmerId === farmer.id);

  const fields: Array<[string, string]> = [
    ['Phone', farmer.phone],
    ['Email', farmer.email ?? '—'],
    ['Organisation', farmer.organisation ?? '—'],
    ['Joined', formatDate(farmer.joinedAt)],
    ['Last active', formatRelative(farmer.lastActiveAt)],
    ['Tier', `Tier ${farmer.tier}`],
    ['Data-sharing consent', farmer.consentGiven ? 'Given' : 'Not given'],
  ];

  return (
    <div className="flex flex-col gap-5">
      <button onClick={onBack} className="text-accent-text w-fit text-sm font-medium">
        ← All farmers
      </button>

      <div className="flex items-center gap-4">
        <Avatar name={farmer.name} size="lg" />
        <div>
          <p className="font-heading text-lg font-semibold">{farmer.name}</p>
          <Chip variant={accountChip(farmer.status)} label={accountLabel(farmer.status)} />
        </div>
      </div>

      <dl className="flex flex-col gap-3 text-sm">
        {fields.map(([k, v]) => (
          <div key={k} className="border-card-line flex items-center justify-between gap-4 border-b pb-2.5">
            <dt className="text-soft">{k}</dt>
            <dd className="truncate font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h4 className="font-heading mb-2 text-sm font-semibold">Plots ({farmerLands.length})</h4>
        <ul className="flex flex-col gap-2">
          {farmerLands.map((l) => {
            const c = cultivationsForLand(l.id)[0];
            return (
              <li key={l.id} className="bg-section-light rounded-panel px-3.5 py-2.5 text-sm">
                <p className="font-medium">{l.name}</p>
                <p className="text-soft text-xs">
                  {l.hectares} ha · {l.soilGroup}
                  {c ? ` · ${cropLabel(c.crop)}, ${stageLabel(c.stage)}` : ''}
                </p>
              </li>
            );
          })}
          {farmerLands.length === 0 && <li className="text-soft text-sm">No plots registered.</li>}
        </ul>
      </section>

      <section>
        <h4 className="font-heading mb-2 text-sm font-semibold">Devices ({farmerDevices.length})</h4>
        <ul className="flex flex-col gap-2">
          {farmerDevices.map((d) => (
            <li key={d.id} className="bg-section-light flex items-center justify-between gap-3 rounded-panel px-3.5 py-2.5 text-sm">
              <span className="min-w-0">
                <span className="block truncate font-medium">{d.serial}</span>
                <span className="text-soft block text-xs">{deviceTypeLabel(d.type)}</span>
              </span>
              <Chip
                variant={batteryChip[batteryState(d.batteryPercent)]}
                label={`${d.batteryPercent}% · ${batteryLabel[batteryState(d.batteryPercent)]}`}
              />
            </li>
          ))}
          {farmerDevices.length === 0 && <li className="text-soft text-sm">No devices installed.</li>}
        </ul>
      </section>
    </div>
  );
}
