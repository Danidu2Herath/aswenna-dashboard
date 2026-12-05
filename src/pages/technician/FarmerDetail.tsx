import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Toast, useToast } from '@/components/ui/Toast';
import { useRole } from '@/auth/RoleContext';
import { FarmerAccountForm } from './FarmerAccountForm';
import { batteryChip, batteryLabel, batteryState, isSilent } from '@/lib/battery';
import { accountChip, accountLabel, deviceTypeLabel } from '@/lib/device';
import { formatDate, formatRelative } from '@/lib/format';
import { areaById, canManageFarmer, cultivationsForLand, devicesForFarmer, lands, setTechnicianFarmerStatus, useStore, userById } from '@/mock';
import { cropLabel } from '@/lib/labels';
import { strings } from '@/strings';
import NotFound from '@/pages/NotFound';

export default function TechnicianFarmerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: actor } = useRole();
  useStore();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const farmer = userById(id ?? null);

  if (!farmer || !canManageFarmer(actor, farmer)) return <NotFound />;
  const nextStatus = farmer.status === 'active' ? 'deactivated' : 'active';
  const statusAction = nextStatus === 'deactivated' ? 'Deactivate' : 'Reactivate';

  function confirmStatus() {
    if (!farmer) return;
    const result = setTechnicianFarmerStatus(farmer.id, nextStatus, actor);
    setError(result);
    if (!result) {
      setConfirming(false);
      toast.show(`${farmer.name}’s account ${nextStatus === 'active' ? 'reactivated' : 'deactivated'}`);
    }
  }

  const plots = lands.filter((l) => l.farmerId === farmer.id);
  const farmerDevices = devicesForFarmer(farmer.id);

  return (
    <>
      <PageHeader
        title={farmer.name}
        subtitle={`${areaById(farmer.areaId)?.name ?? '—'} · Tier ${farmer.tier}`}
        actions={
          <>
            <Button variant="light" size="sm" onClick={() => navigate('/technician/farmers')}>
              <ArrowLeft className="size-4" />
              {strings.common.back}
            </Button>
            {farmer.status === 'active' && (
              <Button size="sm" onClick={() => navigate('/technician/activate')}>
                <Plus className="size-4" />
                {strings.technician.activateTitle}
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-3">
        <Card>
          <div className="flex items-center gap-4">
            <Avatar name={farmer.name} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-medium">{farmer.name}</p>
              <Chip variant={accountChip(farmer.status)} label={accountLabel(farmer.status)} />
            </div>
          </div>
          <dl className="mt-5 flex flex-col gap-3 text-sm">
            {[
              ['Phone', farmer.phone],
              ['Email', farmer.email ?? '—'],
              ['Organisation', farmer.organisation ?? '—'],
              ['Joined', formatDate(farmer.joinedAt)],
              ['Consent', farmer.consentGiven ? 'Given' : strings.officer.consentNotGiven],
            ].map(([k, v]) => (
              <div key={k} className="border-card-line flex justify-between gap-4 border-b pb-2.5">
                <dt className="text-soft">{k}</dt>
                <dd className="truncate font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" variant="light" onClick={() => setEditing(true)}>Edit account</Button>
            <Button size="sm" variant={nextStatus === 'deactivated' ? 'danger' : 'light'} onClick={() => {
              setError(null);
              setConfirming(true);
            }}>
              {statusAction} account
            </Button>
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title="Plots" subtitle="Land registered to this farmer" />
          <ul className="flex flex-col">
            {plots.map((l) => {
              const cults = cultivationsForLand(l.id);
              return (
                <li key={l.id} className="border-card-line/70 flex items-center gap-4 border-b py-3 last:border-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{l.name}</p>
                    <p className="text-soft truncate text-xs">
                      {l.hectares} ha · {l.soilGroup} · {l.agroEcologicalRegion}
                    </p>
                  </div>
                  {cults[0] && <Chip variant="measured" label={cropLabel(cults[0].crop)} />}
                  <Chip
                    variant={l.soilSource === 'measured' ? 'measured' : l.soilSource === 'estimated' ? 'estimated' : 'planned'}
                    label={l.soilSource}
                  />
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="xl:col-span-3">
          <CardHeader title="Devices on this farm" />
          {farmerDevices.length === 0 ? (
            <p className="text-soft text-sm">No devices installed yet.</p>
          ) : (
            <ul className="flex flex-col">
              {farmerDevices.map((d) => (
                <li key={d.id}>
                  <button
                    onClick={() => navigate(`/technician/devices/${d.id}`)}
                    className="border-card-line/70 hover:bg-raised flex w-full items-center gap-4 border-b py-3.5 text-left transition-colors duration-200 last:border-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{d.serial}</p>
                      <p className="text-soft truncate text-xs">{deviceTypeLabel(d.type)}</p>
                    </div>
                    <Chip
                      variant={batteryChip[batteryState(d.batteryPercent)]}
                      label={`${d.batteryPercent}% ${batteryLabel[batteryState(d.batteryPercent)]}`}
                    />
                    <Chip
                      variant={isSilent(d.lastSeen) ? 'note' : 'live'}
                      label={isSilent(d.lastSeen) ? strings.chips.silent : strings.chips.reporting}
                    />
                    <span className="text-soft hidden w-20 text-right text-xs sm:block">
                      {d.lastSeen ? formatRelative(d.lastSeen) : strings.common.never}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      {editing && <FarmerAccountForm farmer={farmer} onClose={() => setEditing(false)} onSaved={(name) => {
        setEditing(false);
        toast.show(`${name}’s account updated`);
      }} />}
      <Modal open={confirming} onClose={() => setConfirming(false)} title={`${statusAction} farmer account`}
        footer={
          <>
            <Button size="sm" variant="light" onClick={() => setConfirming(false)}>{strings.common.cancel}</Button>
            <Button size="sm" variant={nextStatus === 'deactivated' ? 'danger' : 'primary'} onClick={confirmStatus}>
              {statusAction} account
            </Button>
          </>
        }>
        <p className="text-soft text-sm">
          {statusAction} {farmer.name}’s account? Their plots, devices, and consent record stay linked.
        </p>
        {error && <p role="alert" className="text-danger mt-2 text-sm">{error}</p>}
      </Modal>
      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
