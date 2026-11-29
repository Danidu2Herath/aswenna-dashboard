import { useMemo, useState } from 'react';
import { Check, CircleAlert, ScanLine } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { Toast, useToast } from '@/components/ui/Toast';
import { deviceTypeLabel } from '@/lib/device';
import { useRole } from '@/auth/RoleContext';
import { devices, farmersOnly, lands } from '@/mock';
import { strings } from '@/strings';
import { cn } from '@/lib/cn';

type SerialState = 'empty' | 'not-found' | 'not-in-stock' | 'ok';

const STEPS = [
  strings.technician.stepSerial,
  strings.technician.stepFarmer,
  strings.technician.stepLand,
  strings.technician.stepConfirm,
];

export default function ActivateDevice() {
  const { user } = useRole();
  const [serial, setSerial] = useState('');
  const [farmerId, setFarmerId] = useState('');
  const [landId, setLandId] = useState('');
  const toast = useToast();

  const match = useMemo(
    () => devices.find((d) => d.serial.toLowerCase() === serial.trim().toLowerCase()),
    [serial],
  );

  const serialState: SerialState = !serial.trim()
    ? 'empty'
    : !match
      ? 'not-found'
      : match.lifecycle !== 'in-stock'
        ? 'not-in-stock'
        : 'ok';

  const candidates = useMemo(
    () => farmersOnly.filter((f) => f.status === 'active' && f.areaId === user.areaId),
    [user.areaId],
  );
  const plots = useMemo(() => lands.filter((l) => l.farmerId === farmerId), [farmerId]);

  const step = serialState !== 'ok' ? 0 : !farmerId ? 1 : !landId ? 2 : 3;
  const canActivate = serialState === 'ok' && Boolean(farmerId) && Boolean(landId);

  function activate() {
    toast.show(`${match?.serial} activated for ${farmersOnly.find((f) => f.id === farmerId)?.name}`);
    setSerial('');
    setFarmerId('');
    setLandId('');
  }

  return (
    <>
      <PageHeader
        title={strings.technician.activateTitle}
        subtitle="Link a device from inventory to a farmer's plot"
      />

      <ol className="mb-5 flex flex-wrap gap-2">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={cn(
              'rounded-pill border px-4 py-2 text-sm transition-colors duration-200',
              i < step && 'border-tertiary text-tertiary',
              i === step && 'border-accent bg-accent text-white',
              i > step && 'border-card-line text-soft',
            )}
          >
            <span className="tabular mr-1.5 font-medium">{i + 1}</span>
            {label}
          </li>
        ))}
      </ol>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title={strings.technician.stepSerial} subtitle="Scan the label or type the serial" />
          <label className="flex flex-col gap-2">
            <span className="sr-only">{strings.common.serial}</span>
            <span className="relative">
              <ScanLine className="text-soft absolute top-1/2 left-4 size-4 -translate-y-1/2" />
              <input
                value={serial}
                onChange={(e) => {
                  setSerial(e.target.value);
                  setFarmerId('');
                  setLandId('');
                }}
                aria-label={strings.common.serial}
                placeholder="ASW-SN-2700"
                className="bg-bg border-card-line focus:border-accent w-full rounded-pill border py-2.5 pr-4 pl-11 font-mono text-sm outline-none"
              />
            </span>
          </label>

          {serialState === 'not-found' && (
            <p className="text-danger mt-3 flex items-center gap-2 text-sm">
              <CircleAlert className="size-4" />
              {strings.technician.serialNotFound}
            </p>
          )}
          {serialState === 'not-in-stock' && (
            <p className="text-danger mt-3 flex items-center gap-2 text-sm">
              <CircleAlert className="size-4" />
              {strings.technician.serialNotInStock}
            </p>
          )}
          {serialState === 'ok' && match && (
            <div className="mt-4 flex items-center gap-2.5">
              <Chip variant="live" label={strings.technician.serialOk} />
              <span className="text-soft text-sm">{deviceTypeLabel(match.type)}</span>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title={strings.technician.stepFarmer} subtitle="Farmers in your area" />
          <select
            value={farmerId}
            disabled={serialState !== 'ok'}
            aria-label={strings.technician.stepFarmer}
            onChange={(e) => {
              setFarmerId(e.target.value);
              setLandId('');
            }}
            className="bg-bg border-card-line focus:border-accent w-full rounded-pill border px-4 py-2.5 text-sm outline-none disabled:opacity-45"
          >
            <option value="">Choose a farmer…</option>
            {candidates.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>

          <div className="mt-5">
            <CardHeader title={strings.technician.stepLand} />
            <select
              value={landId}
              disabled={!farmerId}
              aria-label={strings.technician.stepLand}
              onChange={(e) => setLandId(e.target.value)}
              className="bg-bg border-card-line focus:border-accent w-full rounded-pill border px-4 py-2.5 text-sm outline-none disabled:opacity-45"
            >
              <option value="">Choose a plot…</option>
              {plots.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} · {l.hectares} ha
                </option>
              ))}
            </select>
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader
            title={strings.technician.stepConfirm}
            subtitle="Place the node, then confirm the first reading"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={activate} disabled={!canActivate} withArrow>
              <Check className="size-4" />
              {strings.technician.activateConfirm}
            </Button>
            <p className="text-soft text-sm">
              {canActivate
                ? 'The device will appear in your fleet once it reports.'
                : 'Complete the steps above to activate.'}
            </p>
          </div>
        </Card>
      </div>

      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
