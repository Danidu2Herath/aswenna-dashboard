import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { StatusDot } from '@/components/ui/StatusDot';
import { UptimeBar } from '@/components/charts/UptimeBar';
import { feedIsStale } from '@/lib/feed';
import { formatRelative } from '@/lib/format';
import { dataFeeds, services } from '@/mock';
import { strings } from '@/strings';
import type { ServiceState } from '@/types';

const STATE_LABEL: Record<ServiceState, string> = {
  up: strings.chips.up,
  degraded: strings.chips.degraded,
  down: strings.chips.down,
};

const STATE_CHIP = { up: 'live', degraded: 'estimated', down: 'note' } as const;

export default function AdminSystemHealth() {
  const up = services.filter((s) => s.state === 'up').length;
  const degraded = services.filter((s) => s.state === 'degraded').length;
  const down = services.filter((s) => s.state === 'down').length;

  return (
    <>
      <PageHeader title={strings.admin.healthTitle} subtitle={strings.admin.healthSubtitle} />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard label={strings.chips.up} value={up} icon={CheckCircle2} tone="tertiary" />
        <StatCard label={strings.chips.degraded} value={degraded} icon={Activity} />
        <StatCard label={strings.chips.down} value={down} icon={AlertTriangle} />
      </div>

      <Card className="mt-5">
        <CardHeader title="Services" subtitle="Checked every minute" />
        <div className="flex flex-col">
          {services.map((s) => (
            <div
              key={s.id}
              data-testid="service-row"
              className="border-card-line/70 grid grid-cols-[1fr_auto] items-center gap-4 border-b py-3.5 last:border-0 md:grid-cols-[1.6fr_auto_auto_auto]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <StatusDot state={s.state} pulse />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{s.name}</p>
                  <p className="text-soft text-xs">
                    Checked {formatRelative(s.lastCheck)}
                  </p>
                </div>
              </div>

              <div className="hidden md:block">
                <UptimeBar samples={s.uptime24h} />
              </div>

              <p className="tabular text-soft hidden text-sm md:block">
                {s.state === 'down' ? '—' : `${s.responseMs} ms`}
              </p>

              <Chip variant={STATE_CHIP[s.state]} label={STATE_LABEL[s.state]} />
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-5">
        <CardHeader title={strings.admin.feedTitle} subtitle="External sources and their fallbacks" />
        <div className="grid gap-4 md:grid-cols-2">
          {dataFeeds.map((f) => {
            const stale = feedIsStale(f.lastUpdated, f.maxAgeHours);
            return (
              <div key={f.id} className="border-card-line rounded-panel border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{f.name}</p>
                    <p className="text-soft truncate text-xs">{f.source}</p>
                  </div>
                  <Chip
                    variant={stale ? 'note' : 'measured'}
                    label={stale ? strings.admin.cached : strings.admin.fresh}
                  />
                </div>
                <p className="text-soft mt-3 text-xs">
                  Updated {formatRelative(f.lastUpdated)} · window {f.maxAgeHours}h
                </p>
                {stale && <p className="text-soft mt-1.5 text-xs italic">{f.fallback}</p>}
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}
