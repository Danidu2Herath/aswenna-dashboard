import { MessageSquare, Send, TriangleAlert } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { DataTable, type Column } from '@/components/data/DataTable';
import { formatDateTime } from '@/lib/format';
import { areaById, broadcasts, userById } from '@/mock';
import { strings } from '@/strings';
import type { Broadcast } from '@/types';

const CHANNEL_LABEL = { app: 'App', sms: 'SMS', both: 'App + SMS' } as const;

export default function AdminBroadcasts() {
  const totalSegments = broadcasts.reduce((s, b) => s + b.smsSegments, 0);
  const totalFailed = broadcasts.reduce((s, b) => s + b.failed, 0);
  const totalDelivered = broadcasts.reduce((s, b) => s + b.delivered, 0);

  const columns: Column<Broadcast>[] = [
    {
      key: 'subject',
      header: 'Message',
      sortable: true,
      render: (b) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{b.subject}</p>
          <p className="text-soft truncate text-xs">
            {areaById(b.areaId)?.name} · {userById(b.sentById)?.name}
          </p>
        </div>
      ),
    },
    {
      key: 'channel',
      header: 'Channel',
      sortable: true,
      render: (b) => <Chip variant={b.channel === 'app' ? 'measured' : 'planned'} label={CHANNEL_LABEL[b.channel]} />,
    },
    {
      key: 'recipients',
      header: 'Recipients',
      sortable: true,
      align: 'right',
      sortValue: (b) => b.recipients,
      render: (b) => <span className="tabular">{b.recipients}</span>,
    },
    {
      key: 'delivered',
      header: 'Delivered',
      sortable: true,
      align: 'right',
      sortValue: (b) => b.delivered,
      render: (b) => <span className="tabular">{b.delivered}</span>,
    },
    {
      key: 'failed',
      header: 'Failed',
      sortable: true,
      align: 'right',
      sortValue: (b) => b.failed,
      render: (b) => (
        <span className={b.failed > 0 ? 'tabular text-danger font-medium' : 'tabular text-soft'}>
          {b.failed}
        </span>
      ),
    },
    {
      key: 'smsSegments',
      header: 'SMS segments',
      sortable: true,
      align: 'right',
      sortValue: (b) => b.smsSegments,
      render: (b) => <span className="tabular">{b.smsSegments || '—'}</span>,
    },
    {
      key: 'sentAt',
      header: 'Sent',
      sortable: true,
      render: (b) => <span className="text-soft text-xs">{formatDateTime(b.sentAt)}</span>,
    },
  ];

  return (
    <>
      <PageHeader title={strings.admin.broadcastsTitle} subtitle={strings.admin.broadcastsSubtitle} />

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard label="Messages delivered" value={totalDelivered} icon={Send} tone="tertiary" />
        <StatCard label="Failed deliveries" value={totalFailed} icon={TriangleAlert} />
        <StatCard
          label="SMS segments sent"
          value={totalSegments}
          icon={MessageSquare}
          delta={{ value: 'Sinhala and Tamil use more segments', positive: false }}
        />
      </div>

      <Card className="mt-5">
        <DataTable
          rows={broadcasts}
          columns={columns}
          getRowId={(b) => b.id}
          searchKeys={['subject']}
          pageSize={10}
        />
      </Card>
    </>
  );
}
