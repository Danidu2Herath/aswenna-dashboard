import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { batteryChip, batteryLabel, batteryState, isSilent } from '@/lib/battery';
import { accountChip, accountLabel, deviceTypeLabel } from '@/lib/device';
import { formatDate, formatRelative } from '@/lib/format';
import { areaById, cultivationsForLand, devicesForFarmer, lands, userById } from '@/mock';
import { strings } from '@/strings';
import NotFound from '@/pages/NotFound';

const CROP_LABEL: Record<string, string> = {
  paddy: 'Paddy',
  chilli: 'Chilli',
  'big-onion': 'Big onion',
  tomato: 'Tomato',
};

export default function TechnicianFarmerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const farmer = userById(id ?? null);

  if (!farmer || farmer.role !== 'farmer') return <NotFound />;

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
            <Button size="sm" onClick={() => navigate('/technician/activate')}>
              <Plus className="size-4" />
              {strings.technician.activateTitle}
            </Button>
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
                  {cults[0] && <Chip variant="measured" label={CROP_LABEL[cults[0].crop]} />}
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
    </>
  );
}
