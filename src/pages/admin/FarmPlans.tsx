import { useState } from 'react';
import { Link } from 'react-router';
import { useRole } from '@/auth/RoleContext';
import { FarmPlanCard } from '@/components/crops/FarmPlanCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SelectField, TextField } from '@/components/ui/Form';
import { isPaddy } from '@/lib/farmPlan';
import { cropTemplates, farmersOnly, farmPlansFor, generatePilotFarmPlan, lands, useStore } from '@/mock';

export default function AdminFarmPlans() {
  useStore();
  const { user } = useRole();
  const templates = cropTemplates.filter((entry) =>
    isPaddy(entry) && entry.status === 'approved' && entry.source && entry.paddyRules?.length,
  );
  const activeFarmers = new Map(farmersOnly.filter((farmer) => farmer.status === 'active').map((farmer) => [farmer.id, farmer]));
  const [templateId, setTemplateId] = useState('');
  const [landId, setLandId] = useState('');
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  return (
    <>
      <PageHeader title="Pilot farm plans" subtitle="Generate a dated paddy plan from an officer-approved template." />
      <Card>
        {templates.length === 0 ? (
          <p className="text-soft text-sm">No approved paddy schedule is available. <Link to="/admin/crops"
            className="text-accent-text font-medium">Create a new paddy template version</Link> and submit it for officer approval.</p>
        ) : (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => {
            event.preventDefault();
            const plantedOn = String(new FormData(event.currentTarget).get('plantedOn') ?? '');
            const error = generatePilotFarmPlan(templateId, landId, plantedOn, user);
            setMessage({ text: error ?? 'Plan generated and added to the farmer’s notification inbox.', error: Boolean(error) });
          }}>
            <SelectField label="Approved paddy template" value={templateId} onChange={(event) => setTemplateId(event.target.value)}
              required placeholder="Choose a version" options={templates.map((entry) => ({ value: entry.id, label: `Paddy v${entry.version}` }))} />
            <SelectField label="Farmer plot" value={landId} onChange={(event) => setLandId(event.target.value)}
              required placeholder="Choose a plot" options={lands.filter((land) => activeFarmers.has(land.farmerId))
                .map((land) => ({ value: land.id, label: `${land.name} · ${activeFarmers.get(land.farmerId)?.name} · ${land.hectares} ha` }))} />
            <TextField type="date" name="plantedOn" label="Planting date" required />
            <div className="self-end"><Button type="submit">Generate paddy plan</Button></div>
            {message && <p className={message.error ? 'text-danger sm:col-span-2' : 'text-soft sm:col-span-2'}
              role={message.error ? 'alert' : 'status'}>{message.text}</p>}
          </form>
        )}
      </Card>
      <div className="mt-5 grid gap-5">
        {farmPlansFor(user).map((plan) => <FarmPlanCard key={plan.id} plan={plan} />)}
      </div>
    </>
  );
}
