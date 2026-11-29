import { useNavigate } from 'react-router';
import { BatteryWarning, Cpu, ShieldCheck, Wrench, WifiOff } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { batteryChip, batteryLabel, batteryState, isSilent } from '@/lib/battery';
import { deviceTypeLabel } from '@/lib/device';
import { formatRelative } from '@/lib/format';
import { landById, userById } from '@/mock';
import { strings } from '@/strings';
import { useMyDevices } from './Devices';

export default function TechnicianOverview() {
  const mine = useMyDevices();
  const navigate = useNavigate();

  const critical = mine.filter((d) => batteryState(d.batteryPercent) === 'critical');
  const low = mine.filter((d) => batteryState(d.batteryPercent) === 'low');
  const silent = mine.filter((d) => isSilent(d.lastSeen));
  const openTasks = mine.flatMap((d) => d.maintenanceTasks.filter((t) => !t.resolvedAt));

  const attention = Array.from(new Set([...critical, ...silent]));

  return (
    <>
      <PageHeader
        title={strings.technician.overviewTitle}
        subtitle="Your fleet across every farmer you support"
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Devices installed" value={mine.length} icon={Cpu} tone="tertiary" />
        <StatCard label="Critical batteries" value={critical.length} icon={BatteryWarning} />
        <StatCard label="Low batteries" value={low.length} icon={BatteryWarning} />
        <StatCard label="Not reporting" value={silent.length} icon={WifiOff} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={strings.technician.attention}
            subtitle="A weak device raises a task before it fails"
          />
          {attention.length === 0 ? (
            <EmptyState
              icon={<ShieldCheck className="size-5" />}
              title={strings.technician.attentionEmpty}
            />
          ) : (
            <ul className="flex flex-col">
              {attention.map((d) => {
                const state = batteryState(d.batteryPercent);
                return (
                  <li key={d.id}>
                    <button
                      onClick={() => navigate(`/technician/devices/${d.id}`)}
                      className="border-card-line/70 hover:bg-raised flex w-full items-center gap-4 border-b py-3.5 text-left transition-colors duration-200 last:border-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{d.serial}</p>
                        <p className="text-soft truncate text-xs">
                          {deviceTypeLabel(d.type)} · {userById(d.farmerId)?.name} ·{' '}
                          {landById(d.landId)?.name}
                        </p>
                      </div>
                      {isSilent(d.lastSeen) && <Chip variant="note" label={strings.chips.silent} />}
                      <Chip variant={batteryChip[state]} label={`${d.batteryPercent}%`} />
                      <span className="text-soft hidden w-20 text-right text-xs sm:block">
                        {d.lastSeen ? formatRelative(d.lastSeen) : strings.common.never}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Open maintenance" />
          {openTasks.length === 0 ? (
            <EmptyState icon={<Wrench className="size-5" />} title="Nothing outstanding" />
          ) : (
            <ul className="flex flex-col gap-3">
              {openTasks.slice(0, 6).map((t) => (
                <li key={t.id} className="border-card-line rounded-panel border p-3.5">
                  <p className="text-sm">{t.reason}</p>
                  <p className="text-soft mt-1 text-xs">Raised {formatRelative(t.raisedAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
