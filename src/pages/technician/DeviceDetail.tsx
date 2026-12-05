import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, BatteryWarning, Radio, Wrench } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Toast, useToast } from '@/components/ui/Toast';
import { SelectField, TextAreaField } from '@/components/ui/Form';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { LineChart } from '@/components/charts/LineChart';
import { batteryChip, batteryLabel, batteryState, isSilent } from '@/lib/battery';
import { deviceTypeLabel, lifecycleChip, lifecycleLabel } from '@/lib/device';
import { formatDate, formatDateTime, formatRelative } from '@/lib/format';
import { useRole } from '@/auth/RoleContext';
import { areaById, deviceById, devices, landById, markDeviceFaulty, replaceDevice, useStore, userById } from '@/mock';
import { strings } from '@/strings';
import NotFound from '@/pages/NotFound';

export default function TechnicianDeviceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const device = deviceById(id ?? null);
  const { user: actor } = useRole();
  const toast = useToast();
  useStore();
  const [dialog, setDialog] = useState<'replace' | 'faulty' | null>(null);
  const [reason, setReason] = useState('');
  const [replacementId, setReplacementId] = useState('');

  if (!device) return <NotFound />;

  const inStock = devices.filter((d) => d.lifecycle === 'in-stock' && d.type === device.type);
  const canAct = device.lifecycle === 'activated' || device.lifecycle === 'faulty';

  const farmer = userById(device.farmerId);
  const land = landById(device.landId);
  const area = areaById(device.areaId);
  const hasReadings = device.readings.length > 0;
  const bState = batteryState(device.batteryPercent);

  const history = device.readings.map((r, i) => ({
    point: `${device.readings.length - i}`,
    battery: r.batteryPercent,
    signal: Math.abs(r.signalDbm),
  }));

  return (
    <>
      <PageHeader
        title={device.serial}
        subtitle={`${deviceTypeLabel(device.type)} · firmware ${device.firmware}`}
        actions={
          <>
            <Button variant="light" size="sm" onClick={() => navigate('/technician/devices')}>
              <ArrowLeft className="size-4" />
              {strings.common.back}
            </Button>
            <Button variant="ghost" size="sm" disabled={!canAct} onClick={() => setDialog('replace')}>
              {strings.technician.replace}
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={device.lifecycle !== 'activated'}
              onClick={() => setDialog('faulty')}
            >
              {strings.technician.markFaulty}
            </Button>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader title="Assignment" />
            {farmer ? (
              <div className="flex items-center gap-3">
                <Avatar name={farmer.name} size="lg" />
                <div className="min-w-0">
                  <p className="truncate font-medium">{farmer.name}</p>
                  <p className="text-soft truncate text-sm">{farmer.phone}</p>
                </div>
              </div>
            ) : (
              <p className="text-soft text-sm">Not assigned to a farmer.</p>
            )}

            <dl className="mt-5 flex flex-col gap-3 text-sm">
              {[
                [strings.common.land, land?.name ?? '—'],
                ['Plot size', land ? `${land.hectares} ha` : '—'],
                ['Soil group', land?.soilGroup ?? '—'],
                [strings.common.area, area ? `${area.name}, ${area.district}` : '—'],
                ['Installed', formatDate(device.installedAt)],
              ].map(([k, v]) => (
                <div key={k} className="border-card-line flex justify-between gap-4 border-b pb-2.5">
                  <dt className="text-soft">{k}</dt>
                  <dd className="truncate font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <CardHeader title="Status" />
            <div className="flex flex-wrap gap-2.5">
              <Chip variant={lifecycleChip(device.lifecycle)} label={lifecycleLabel(device.lifecycle)} />
              <Chip variant={batteryChip[bState]} label={`${strings.common.battery}: ${batteryLabel[bState]}`} />
              <Chip
                variant={isSilent(device.lastSeen) ? 'note' : 'live'}
                label={isSilent(device.lastSeen) ? strings.chips.silent : strings.chips.reporting}
              />
            </div>
            <dl className="mt-5 flex flex-col gap-3 text-sm">
              {[
                [strings.common.battery, `${device.batteryPercent}%`],
                [strings.common.signal, device.signalDbm ? `${device.signalDbm} dBm` : '—'],
                [
                  strings.common.lastSeen,
                  device.lastSeen ? formatRelative(device.lastSeen) : strings.common.never,
                ],
              ].map(([k, v]) => (
                <div key={k} className="border-card-line flex justify-between gap-4 border-b pb-2.5">
                  <dt className="text-soft">{k}</dt>
                  <dd className="tabular font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>

        <div className="flex flex-col gap-5 xl:col-span-2">
          {hasReadings ? (
            <>
              <Card>
                <CardHeader title={strings.technician.batteryHistory} subtitle="Last 14 readings" />
                <div data-testid="battery-history">
                  <LineChart
                    data={history}
                    xKey="point"
                    series={[{ key: 'battery', label: strings.common.battery, tone: 'tertiary' }]}
                    height={200}
                  />
                </div>
              </Card>

              <Card>
                <CardHeader title={strings.technician.signalHistory} subtitle="Absolute dBm, lower is better" />
                <LineChart
                  data={history}
                  xKey="point"
                  series={[{ key: 'signal', label: strings.common.signal }]}
                  height={200}
                />
              </Card>

              <Card>
                <CardHeader title={strings.technician.recentReadings} />
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-card-line text-soft border-b text-left text-xs uppercase">
                        <th className="pb-2 font-medium">When</th>
                        <th className="pb-2 font-medium">Soil moisture</th>
                        <th className="pb-2 font-medium">Soil temp</th>
                        <th className="pb-2 font-medium">Rainfall</th>
                        <th className="pb-2 font-medium">{strings.common.battery}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {device.readings.slice(0, 6).map((r) => (
                        <tr key={r.at} className="border-card-line/70 border-b last:border-0">
                          <td className="py-2.5">{formatDateTime(r.at)}</td>
                          <td className="tabular py-2.5">{r.soilMoisture ? `${r.soilMoisture}%` : '—'}</td>
                          <td className="tabular py-2.5">{r.soilTemp ? `${r.soilTemp}°C` : '—'}</td>
                          <td className="tabular py-2.5">{r.rainfallMm !== undefined ? `${r.rainfallMm} mm` : '—'}</td>
                          <td className="tabular py-2.5">{r.batteryPercent}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          ) : (
            <Card>
              <EmptyState
                icon={<Radio className="size-5" />}
                title={strings.technician.noReadings}
                description={strings.technician.noReadingsHint}
              />
            </Card>
          )}

          <Card>
            <CardHeader title={strings.technician.maintenance} />
            {device.maintenanceTasks.length === 0 ? (
              <p className="text-soft text-sm">No maintenance raised for this device.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {device.maintenanceTasks.map((t) => (
                  <li
                    key={t.id}
                    className="border-card-line rounded-panel flex items-start gap-3 border p-3.5"
                  >
                    <span className="bg-tertiary/12 text-tertiary mt-0.5 grid size-8 shrink-0 place-items-center rounded-tile">
                      {t.reason.toLowerCase().includes('battery') ? (
                        <BatteryWarning className="size-4" />
                      ) : (
                        <Wrench className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">{t.reason}</p>
                      <p className="text-soft text-xs">Raised {formatRelative(t.raisedAt)}</p>
                    </div>
                    <Chip
                      variant={t.resolvedAt ? 'neutral' : 'note'}
                      label={t.resolvedAt ? 'Resolved' : 'Open'}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <Modal
        open={dialog === 'faulty'}
        onClose={() => setDialog(null)}
        title={strings.technician.markFaulty}
        footer={
          <>
            <Button variant="light" size="sm" onClick={() => setDialog(null)}>
              {strings.common.cancel}
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={!reason.trim()}
              onClick={() => {
                markDeviceFaulty(device.id, reason.trim(), actor);
                toast.show(`${device.serial} marked faulty`);
                setReason('');
                setDialog(null);
              }}
            >
              {strings.technician.markFaulty}
            </Button>
          </>
        }
      >
        <TextAreaField
          label="What is wrong?"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          hint="This is added to the maintenance history."
        />
      </Modal>

      <Modal
        open={dialog === 'replace'}
        onClose={() => setDialog(null)}
        title={strings.technician.replace}
        footer={
          <>
            <Button variant="light" size="sm" onClick={() => setDialog(null)}>
              {strings.common.cancel}
            </Button>
            <Button
              size="sm"
              disabled={!replacementId}
              onClick={() => {
                replaceDevice(device.id, replacementId, actor);
                toast.show(`${device.serial} replaced`);
                setReplacementId('');
                setDialog(null);
                navigate('/technician/devices');
              }}
            >
              {strings.technician.replace}
            </Button>
          </>
        }
      >
        {inStock.length === 0 ? (
          <p className="text-soft text-sm">
            No {deviceTypeLabel(device.type).toLowerCase()} in stock. Ask an admin to register more devices.
          </p>
        ) : (
          <SelectField
            label="Replacement from stock"
            value={replacementId}
            onChange={(e) => setReplacementId(e.target.value)}
            placeholder="Choose a device"
            options={inStock.map((d) => ({ value: d.id, label: d.serial }))}
            hint={`${device.serial} is retired and the replacement takes over this plot.`}
          />
        )}
      </Modal>

      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
