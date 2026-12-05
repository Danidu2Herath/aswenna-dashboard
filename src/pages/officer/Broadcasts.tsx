import { useState } from 'react';
import { Send } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { FilterSelect } from '@/components/data/FilterBar';
import { SearchInput } from '@/components/data/SearchInput';
import { Toast, useToast } from '@/components/ui/Toast';
import { formatDateTime } from '@/lib/format';
import { broadcasts, userById } from '@/mock';
import { useOfficerArea } from './useOfficerArea';
import { strings } from '@/strings';

const CHANNELS = [
  { value: 'app', label: 'App only' },
  { value: 'sms', label: 'SMS only' },
  { value: 'both', label: 'App + SMS' },
] as const;

export default function OfficerBroadcasts() {
  const { area, farmers } = useOfficerArea();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [channel, setChannel] = useState<'app' | 'sms' | 'both'>('both');
  const [historyChannel, setHistoryChannel] = useState('all');
  const [query, setQuery] = useState('');
  const toast = useToast();

  const history = broadcasts.filter((b) =>
    b.areaId === area?.id &&
    (historyChannel === 'all' || b.channel === historyChannel) &&
    `${b.subject} ${b.body}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const canSend = subject.trim().length > 0 && body.trim().length > 0;

  function send() {
    toast.show(`Broadcast queued for ${farmers.length} farmers`);
    setSubject('');
    setBody('');
  }

  return (
    <>
      <PageHeader
        title={strings.officer.broadcastsTitle}
        subtitle={area ? `Everyone in ${area.name}` : undefined}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title={strings.officer.compose} subtitle={`${farmers.length} farmers will receive this`} />
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">Subject</span>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                aria-label="Subject"
                placeholder="Heavy rain expected in 48 hours"
                className="bg-bg border-card-line focus:border-accent rounded-panel border px-4 py-2.5 text-sm outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">Message</span>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={5}
                aria-label="Message"
                placeholder="Delay the next fertilizer application until the rain passes."
                className="bg-bg border-card-line focus:border-accent rounded-panel border px-4 py-3 text-sm outline-none"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              {CHANNELS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setChannel(c.value)}
                  className={
                    channel === c.value
                      ? 'bg-accent rounded-pill px-4 py-2 text-sm font-medium text-white'
                      : 'border-card-line text-soft hover:text-text rounded-pill border px-4 py-2 text-sm'
                  }
                >
                  {c.label}
                </button>
              ))}
            </div>

            {channel !== 'app' && (
              <p className="text-soft text-xs">
                Roughly {farmers.length * 3} SMS segments. Sinhala and Tamil use more.
              </p>
            )}

            <Button onClick={send} disabled={!canSend} withArrow>
              <Send className="size-4" />
              {strings.officer.sendBroadcast}
            </Button>
          </div>
        </Card>

        <Card>
          <CardHeader title="Sent in your area" />
          <div className="mb-3 flex flex-wrap gap-2">
            <SearchInput value={query} onChange={setQuery} label="Search sent messages" placeholder="Search messages" />
            <FilterSelect label="History channel" value={historyChannel} onChange={setHistoryChannel}
              options={[{ value: 'all', label: 'All' }, ...CHANNELS]} />
          </div>
          {history.length === 0 && <p className="text-soft text-sm">No messages match these filters.</p>}
          <ul className="flex flex-col">
            {history.map((b) => (
              <li key={b.id} className="border-card-line/70 border-b py-3.5 last:border-0">
                <div className="flex items-start justify-between gap-3">
                  <p className="truncate text-sm font-medium">{b.subject}</p>
                  <Chip variant={b.failed > 0 ? 'note' : 'live'} label={`${b.delivered}/${b.recipients}`} />
                </div>
                <p className="text-soft mt-1 text-xs">
                  {userById(b.sentById)?.name} · {formatDateTime(b.sentAt)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
