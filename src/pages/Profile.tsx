import { useRole } from '@/auth/RoleContext';
import { Card, CardHeader } from '@/components/ui/Card';
import { PageHeader } from '@/components/layout/PageHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Chip } from '@/components/ui/Chip';
import { strings } from '@/strings';
import { formatDate } from '@/lib/format';

export default function Profile() {
  const { user, role } = useRole();

  return (
    <>
      <PageHeader title={strings.nav.profile} />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="lg" />
            <div className="min-w-0">
              <p className="font-heading truncate text-lg font-semibold">{user.name}</p>
              <p className="text-soft truncate text-sm">{strings.roles[role]}</p>
            </div>
          </div>
          <dl className="mt-6 flex flex-col gap-3 text-sm">
            {[
              ['Email', user.email ?? '—'],
              ['Phone', user.phone],
              ['Organisation', user.organisation ?? '—'],
              ['Joined', formatDate(user.joinedAt)],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4">
                <dt className="text-soft">{k}</dt>
                <dd className="truncate font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Preferences" subtitle="Language, theme and notifications" />
          <div className="flex flex-col gap-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium">Language</p>
                <p className="text-soft text-xs">Sinhala and Tamil arrive with the farmer app.</p>
              </div>
              <select
                disabled
                aria-label="Language"
                className="bg-bg border-card-line text-soft rounded-pill border px-4 py-2 text-sm"
              >
                <option>English</option>
              </select>
            </div>
            <div className="border-card-line flex items-center justify-between gap-4 border-t pt-4">
              <div>
                <p className="font-medium">Theme</p>
                <p className="text-soft text-xs">Switch from the top bar; your choice is remembered.</p>
              </div>
              <Chip variant="measured" label="Follows your device by default" />
            </div>
            <div className="border-card-line flex items-center justify-between gap-4 border-t pt-4">
              <div>
                <p className="font-medium">Notifications</p>
                <p className="text-soft text-xs">Alerts for diagnoses, device failures and broadcasts.</p>
              </div>
              <Chip variant="live" label="On" />
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
