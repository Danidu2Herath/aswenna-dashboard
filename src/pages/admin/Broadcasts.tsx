import { useState } from 'react';
import { MessageSquare, Send, TriangleAlert } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Toast, useToast } from '@/components/ui/Toast';
import { CheckPills, SelectField, TextAreaField, TextField } from '@/components/ui/Form';
import { Chip } from '@/components/ui/Chip';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilterSelect } from '@/components/data/FilterBar';
import { formatDateTime } from '@/lib/format';
import { useRole } from '@/auth/RoleContext';
import { areaById, areas, broadcasts, recipientsFor, sendBroadcast, useStore, userById } from '@/mock';
import { strings } from '@/strings';
import type { Broadcast, Role } from '@/types';

const CHANNEL_LABEL = { app: 'App', sms: 'SMS', both: 'App + SMS' } as const;

const AUDIENCES: Array<{ value: Role; label: string }> = [
  { value: 'farmer', label: 'Farmers' },
  { value: 'technician', label: 'Technicians' },
  { value: 'officer', label: 'Extension officers' },
];

const audienceLabel = (b: Broadcast) =>
  b.audience.map((r) => AUDIENCES.find((a) => a.value === r)?.label ?? r).join(', ');

export default function AdminBroadcasts() {
  useStore();
  const { user: actor } = useRole();
  const toast = useToast();
  const [audience, setAudience] = useState<Role[]>(['farmer']);
  const [areaId, setAreaId] = useState('all');
  const [channel, setChannel] = useState<Broadcast['channel']>('both');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [historyChannel, setHistoryChannel] = useState('all');
  const [historyArea, setHistoryArea] = useState('any');
  const history = broadcasts.filter((b) =>
    (historyChannel === 'all' || b.channel === historyChannel) &&
    (historyArea === 'any' || b.areaId === historyArea),
  );

  const recipients = recipientsFor(audience, areaId).length;
  const canSend = audience.length > 0 && subject.trim() !== '' && body.trim() !== '' && recipients > 0;

  function send() {
    sendBroadcast({ areaId, audience, channel, subject: subject.trim(), body: body.trim() }, actor);
    toast.show(`Broadcast sent to ${recipients} ${recipients === 1 ? 'person' : 'people'}`);
    setSubject('');
    setBody('');
  }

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
            {b.areaId === 'all' ? 'All areas' : areaById(b.areaId)?.name} · {audienceLabel(b)} · {userById(b.sentById)?.name}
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
        <CardHeader
          title="Send a message"
          subtitle="Reach farmers, technicians or extension officers separately, or all at once"
        />
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="flex flex-col gap-4">
            <CheckPills legend="Send to" value={audience} onChange={(v) => setAudience(v as Role[])} options={AUDIENCES} />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Area"
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                options={[{ value: 'all', label: 'All areas' }, ...areas.map((a) => ({ value: a.id, label: a.name }))]}
              />
              <SelectField
                label="Channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value as Broadcast['channel'])}
                options={[
                  { value: 'app', label: 'App only' },
                  { value: 'sms', label: 'SMS only' },
                  { value: 'both', label: 'App + SMS' },
                ]}
              />
            </div>
            <p className="text-soft text-sm" data-testid="recipient-count">
              {audience.length === 0
                ? 'Choose who should receive this.'
                : `${recipients} active ${recipients === 1 ? 'recipient' : 'recipients'} will receive this`}
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <TextField label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
            <TextAreaField label="Message" rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
            <Button onClick={send} disabled={!canSend} withArrow className="self-start">
              Send message
            </Button>
          </div>
        </div>
      </Card>

      <Card className="mt-5">
        <DataTable
          rows={history}
          columns={columns}
          getRowId={(b) => b.id}
          searchKeys={['subject', 'body']}
          searchValues={(b) => [areaById(b.areaId)?.name, audienceLabel(b), userById(b.sentById)?.name]}
          pageSize={10}
          toolbar={
            <>
              <FilterSelect label="History channel" value={historyChannel} onChange={setHistoryChannel} options={[
                { value: 'all', label: 'All' },
                ...Object.entries(CHANNEL_LABEL).map(([value, label]) => ({ value, label })),
              ]} />
              <FilterSelect label="History area" value={historyArea} onChange={setHistoryArea} options={[
                { value: 'any', label: 'Any area' },
                { value: 'all', label: 'Sent to all areas' },
                ...areas.map((area) => ({ value: area.id, label: area.name })),
              ]} />
            </>
          }
        />
      </Card>

      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
