import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Sparkline } from '@/components/charts/Sparkline';
import { kpiStatus, type KpiStatus } from '@/lib/kpi';
import { pilotKpis } from '@/mock';
import { strings } from '@/strings';
import type { ChipVariant } from '@/components/ui/Chip';

const CHIP: Record<KpiStatus, ChipVariant> = {
  met: 'live',
  close: 'estimated',
  missed: 'note',
};

const LABEL: Record<KpiStatus, string> = {
  met: strings.admin.met,
  close: strings.admin.close,
  missed: strings.admin.missed,
};

const TONE: Record<KpiStatus, 'success' | 'warning' | 'danger'> = {
  met: 'success',
  close: 'warning',
  missed: 'danger',
};

export function PilotKpiPanel() {
  return (
    <Card>
      <CardHeader title={strings.admin.pilotTitle} subtitle={strings.admin.pilotSubtitle} />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {pilotKpis.map((kpi) => {
          const status = kpiStatus(kpi.value, kpi.target);
          return (
            <div
              key={kpi.id}
              data-testid="pilot-kpi"
              className="border-card-line rounded-panel border p-4"
            >
              <p className="text-soft min-h-9 text-xs leading-snug">{kpi.label}</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-heading tabular text-3xl font-semibold">
                  {kpi.value}
                  {kpi.unit}
                </span>
              </div>
              <p className="text-soft tabular mt-1 text-xs">
                {strings.common.target}: {kpi.target}
                {kpi.unit}
              </p>
              <div className="mt-3">
                <ProgressBar value={kpi.value} max={100} tone={TONE[status]} />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <Chip variant={CHIP[status]} label={LABEL[status]} />
                <div className="w-16">
                  <Sparkline values={kpi.trend} tone={status === 'met' ? 'tertiary' : 'danger'} height={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
