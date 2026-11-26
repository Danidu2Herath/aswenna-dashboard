import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { AlertTriangle, ClipboardList, Leaf, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { BarChart } from '@/components/charts/BarChart';
import { Button } from '@/components/ui/Button';
import { isFallingBehind, STAGES, stageLabel } from '@/lib/cultivation';
import { visibleFarmer } from '@/lib/consent';
import { needsReview, DEFAULT_THRESHOLD } from '@/lib/diagnosis';
import { batteryState, isSilent } from '@/lib/battery';
import { useOfficerArea } from './useOfficerArea';
import { landById, userById } from '@/mock';
import { strings } from '@/strings';

const CROP_LABEL: Record<string, string> = {
  paddy: 'Paddy',
  chilli: 'Chilli',
  'big-onion': 'Big onion',
  tomato: 'Tomato',
};

export default function OfficerAreaDashboard() {
  const { area, farmers, cultivations, diagnoses, devices } = useOfficerArea();
  const navigate = useNavigate();

  const behind = useMemo(() => cultivations.filter(isFallingBehind), [cultivations]);
  const pending = diagnoses.filter((d) => needsReview(d, DEFAULT_THRESHOLD) && d.reviewStatus === 'pending');
  const unhealthyDevices = devices.filter(
    (d) => d.lifecycle === 'activated' && (isSilent(d.lastSeen) || batteryState(d.batteryPercent) !== 'ok'),
  );

  const stageData = STAGES.map((s) => ({
    stage: stageLabel(s).split(' ')[0],
    plots: cultivations.filter((c) => c.stage === s).length,
  }));

  return (
    <>
      <PageHeader
        title={strings.officer.areaTitle}
        subtitle={area ? `${area.name}, ${area.district} · ${area.organisation}` : undefined}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Farmers" value={farmers.length} icon={Users} tone="tertiary" />
        <StatCard label="Active plots" value={cultivations.length} icon={Leaf} tone="tertiary" />
        <StatCard label={strings.officer.fallingBehind} value={behind.length} icon={AlertTriangle} />
        <StatCard label={strings.admin.awaitingReview} value={pending.length} icon={ClipboardList} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={strings.officer.stageDistribution} subtitle="Plots by growth stage" />
          <BarChart data={stageData} xKey="stage" barKey="plots" tone="tertiary" height={220} />
        </Card>

        <Card>
          <CardHeader
            title={strings.officer.reviewTitle}
            action={
              <Button variant="light" size="sm" onClick={() => navigate('/officer/review')}>
                {strings.common.viewAll}
              </Button>
            }
          />
          {pending.length === 0 ? (
            <EmptyState title={strings.officer.reviewEmpty} />
          ) : (
            <ul className="flex flex-col gap-3">
              {pending.slice(0, 5).map((d) => (
                <li key={d.id} className="border-card-line rounded-panel border p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-medium">{d.predicted}</p>
                    <Chip variant="estimated" label={`${Math.round(d.confidence * 100)}%`} />
                  </div>
                  <p className="text-soft mt-1 truncate text-xs">
                    {CROP_LABEL[d.crop]} · {landById(d.landId)?.name}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title={strings.officer.fallingBehind} subtitle="Overdue tasks or crop health under the curve" />
          {behind.length === 0 ? (
            <EmptyState title="Every plot is on track" />
          ) : (
            <ul className="flex flex-col">
              {behind.slice(0, 6).map((c) => {
                const land = landById(c.landId)!;
                const farmer = visibleFarmer(userById(land.farmerId)!);
                return (
                  <li key={c.id} className="border-card-line/70 flex items-center gap-4 border-b py-3 last:border-0">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{land.name}</p>
                      <p className="text-soft truncate text-xs">
                        {farmer.name} · {CROP_LABEL[c.crop]} · {stageLabel(c.stage)}
                      </p>
                    </div>
                    <div className="hidden w-28 sm:block">
                      <ProgressBar
                        value={c.cropHealthIndex * 100}
                        max={100}
                        tone={c.cropHealthIndex < c.expectedHealthIndex ? 'danger' : 'success'}
                      />
                    </div>
                    {c.overdueTasks > 0 && <Chip variant="note" label={`${c.overdueTasks} overdue`} />}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title={strings.officer.deviceHealthTitle}
            action={
              <Button variant="light" size="sm" onClick={() => navigate('/officer/devices')}>
                {strings.common.viewAll}
              </Button>
            }
          />
          {unhealthyDevices.length === 0 ? (
            <EmptyState title="All devices healthy" />
          ) : (
            <ul className="flex flex-col gap-3">
              {unhealthyDevices.slice(0, 5).map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{d.serial}</span>
                    <span className="text-soft block truncate text-xs">{landById(d.landId)?.name}</span>
                  </span>
                  <Chip
                    variant={isSilent(d.lastSeen) ? 'note' : 'estimated'}
                    label={isSilent(d.lastSeen) ? strings.chips.silent : `${d.batteryPercent}%`}
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
