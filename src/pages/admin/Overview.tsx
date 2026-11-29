import { Boxes, ClipboardList, Leaf, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Timeline } from '@/components/ui/Timeline';
import { LineChart } from '@/components/charts/LineChart';
import { PilotKpiPanel } from '@/components/admin/PilotKpiPanel';
import { auditEntries, cultivations, devices, diagnoses, registrationTrend, users } from '@/mock';
import { strings } from '@/strings';

export default function AdminOverview() {
  const farmers = users.filter((u) => u.role === 'farmer' && u.status === 'active').length;
  const activePlots = cultivations.length;
  const online = devices.filter((d) => d.lifecycle === 'activated' && d.lastSeen !== null).length;
  const activated = devices.filter((d) => d.lifecycle === 'activated').length;
  const awaiting = diagnoses.filter((d) => d.reviewStatus === 'pending').length;

  return (
    <>
      <PageHeader
        title={strings.admin.overviewTitle}
        subtitle="Platform-wide health and pilot progress"
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={strings.admin.totalFarmers}
          value={farmers}
          icon={Users}
          delta={{ value: '+12 this month', positive: true }}
        />
        <StatCard label={strings.admin.activePlots} value={activePlots} icon={Leaf} tone="tertiary" />
        <StatCard
          label={strings.admin.devicesOnline}
          value={`${online}/${activated}`}
          icon={Boxes}
          tone="tertiary"
        />
        <StatCard
          label={strings.admin.awaitingReview}
          value={awaiting}
          icon={ClipboardList}
          delta={{ value: 'Officers review below 0.70 confidence', positive: false }}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={strings.admin.registrations} subtitle="Farmers and devices added per month" />
          <LineChart
            data={registrationTrend}
            xKey="month"
            series={[
              { key: 'farmers', label: 'Farmers' },
              { key: 'devices', label: 'Devices', tone: 'tertiary' },
            ]}
            height={260}
          />
        </Card>

        <Card>
          <CardHeader title={strings.admin.recentActivity} />
          <Timeline
            entries={auditEntries.slice(0, 7).map((e) => ({
              id: e.id,
              title: e.action,
              meta: `${e.actorName} · ${e.target}`,
              at: e.at,
            }))}
          />
        </Card>
      </div>

      <div className="mt-5">
        <PilotKpiPanel />
      </div>
    </>
  );
}
