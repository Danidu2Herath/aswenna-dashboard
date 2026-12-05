import { useState } from 'react';
import { MapPin, Pencil, Plus, X } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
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

const technicians = () => users.filter((u) => u.role === 'technician' && u.status === 'active');
const officers = () => users.filter((u) => u.role === 'officer' && u.status === 'active');

export default function AdminAreas() {
  useStore();
  const { user: actor } = useRole();
  const toast = useToast();
  const [form, setForm] = useState<{ mode: 'add' } | { mode: 'edit'; area: Area } | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);

  const viewingArea = areas.find((a) => a.id === viewing) ?? null;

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

  function addTechnician(area: Area, id: string) {
    if (!id || area.technicianIds.includes(id)) return;
    updateArea(area.id, { technicianIds: [...area.technicianIds, id] }, actor);
    toast.show(`${userById(id)?.name} added to ${area.name}`);
  }

  function removeTechnician(area: Area, id: string) {
    updateArea(area.id, { technicianIds: area.technicianIds.filter((t) => t !== id) }, actor);
    toast.show(`${userById(id)?.name} removed from ${area.name}`);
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

      <div className="grid gap-5 lg:grid-cols-2">
        {areas.map((area) => {
          const farmers = users.filter((u) => u.role === 'farmer' && u.areaId === area.id);
          const plots = lands.filter((l) => l.areaId === area.id);
          const areaDevices = devices.filter((d) => d.areaId === area.id);
          const officer = userById(area.officerId);
          const assigned = area.technicianIds.map((id) => userById(id)).filter((u): u is User => u !== null);
          const available = technicians().filter((t) => !area.technicianIds.includes(t.id));

          return (
            <Card key={area.id} className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-heading text-lg font-semibold">{area.name}</h3>
                  <p className="text-soft mt-0.5 flex items-center gap-1.5 text-sm">
                    <MapPin className="size-3.5" />
                    {area.district} · {area.organisation}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {officer ? (
                    <Chip variant="live" label="Covered" />
                  ) : (
                    <Chip variant="note" label="No officer assigned" />
                  )}
                  <button
                    onClick={() => setForm({ mode: 'edit', area })}
                    aria-label={`Edit ${area.name}`}
                    className="border-card-line text-soft hover:text-text grid size-8 place-items-center rounded-full border"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  ['Farmers', farmers.length],
                  ['Plots', plots.length],
                  ['Devices', areaDevices.length],
                ].map(([label, value]) => (
                  <div key={label} className="bg-section-light rounded-panel px-3 py-2.5">
                    <p className="font-heading tabular text-xl font-semibold">{value}</p>
                    <p className="text-soft text-xs">{label}</p>
                  </div>
                ))}
              </div>

              <div className="border-card-line flex flex-col gap-3 border-t pt-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-soft text-sm">{strings.roles.officer}</span>
                  {officer ? (
                    <span className="flex items-center gap-2">
                      <Avatar name={officer.name} size="sm" />
                      <span className="text-sm font-medium">{officer.name}</span>
                    </span>
                  ) : (
                    <span className="text-soft text-sm">Unassigned</span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-soft text-sm">Technicians ({assigned.length})</span>
                  {assigned.length === 0 && <span className="text-soft text-sm">None assigned</span>}
                  <ul className="flex flex-wrap gap-2">
                    {assigned.map((t) => (
                      <li
                        key={t.id}
                        className="bg-section-light flex items-center gap-2 rounded-pill py-1 pr-1.5 pl-1.5 text-sm"
                      >
                        <Avatar name={t.name} size="sm" />
                        {t.name}
                        <button
                          onClick={() => removeTechnician(area, t.id)}
                          aria-label={`Remove ${t.name} from ${area.name}`}
                          className="text-soft hover:text-danger grid size-5 place-items-center rounded-full"
                        >
                          <X className="size-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  {available.length > 0 && (
                    <select
                      aria-label={`Add technician to ${area.name}`}
                      value=""
                      onChange={(e) => addTechnician(area, e.target.value)}
                      className="bg-bg border-card-line text-soft w-fit rounded-pill border px-3.5 py-1.5 text-sm outline-none"
                    >
                      <option value="">+ Add technician</option>
                      {available.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <Button variant="ghost" size="sm" className="self-start" onClick={() => setViewing(area.id)}>
                View farmers ({farmers.length})
              </Button>
            </Card>
          );
        })}
      </div>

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
          options={officers().map((o) => ({ value: o.id, label: o.name }))}
        />
        <CheckPills
          legend="Technicians (one or more)"
          value={technicianIds}
          onChange={setTechnicianIds}
          options={technicians().map((t) => ({ value: t.id, label: t.name }))}
        />
      </div>
    </Modal>
  );
}

function AreaFarmers({ area }: { area: Area }) {
  const [farmerId, setFarmerId] = useState<string | null>(null);
  const farmers = users.filter((u) => u.role === 'farmer' && u.areaId === area.id);
  const farmer = farmers.find((f) => f.id === farmerId) ?? null;

  if (farmer) return <FarmerProfile farmer={farmer} onBack={() => setFarmerId(null)} />;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-soft text-sm">
        {farmers.length} farmer{farmers.length === 1 ? '' : 's'} in {area.name}. Select one for details.
      </p>
      {farmers.length === 0 && <p className="text-soft text-sm">No farmers in this area yet.</p>}
      <ul className="flex flex-col gap-1.5">
        {farmers.map((f) => (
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
