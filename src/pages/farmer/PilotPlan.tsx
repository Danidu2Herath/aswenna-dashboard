import { useState } from 'react';
import { useRole } from '@/auth/RoleContext';
import { FarmPlanCard } from '@/components/crops/FarmPlanCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SelectField, TextField } from '@/components/ui/Form';
import { farmPlansFor, submitPilotDiagnosis, useStore } from '@/mock';

export default function FarmerPilotPlan() {
  useStore();
  const { user } = useRole();
  const plans = farmPlansFor(user);
  const [land, setLand] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const plots = [...new Map(plans.map((plan) => [plan.landId, { value: plan.landId, label: plan.plotName }])).values()];

  function submit() {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 500_000) {
      setMessage({ text: 'Choose a JPEG, PNG, or WebP photo under 500 KB.', error: true });
      return;
    }
    const reader = new FileReader();
    setLoading(true);
    reader.onload = () => {
      const error = submitPilotDiagnosis(land, String(reader.result), user);
      setMessage({ text: error ?? 'Photo sent to your area’s extension officer for review.', error: Boolean(error) });
      setLoading(false);
    };
    reader.onerror = () => {
      setMessage({ text: 'This photo could not be opened.', error: true });
      setLoading(false);
    };
    reader.readAsDataURL(file);
  }

  return (
    <>
      <PageHeader title="My paddy plans" subtitle="Farmer preview · Plans and notifications are stored in this browser." />
      {plans.length === 0 ? <Card><p className="text-soft text-sm">You do not have a paddy plan yet. Check the notification bell for updates.</p></Card> : (
        <div className="flex flex-col gap-5">
          {plans.map((plan) => <FarmPlanCard key={plan.id} plan={plan} />)}
          <Card>
            <h2 className="font-heading mb-2 text-lg font-semibold">Ask an extension officer about a crop photo</h2>
            <p className="text-soft mb-4 text-sm">Use a sample image for this preview. The officer’s reply will appear in your notification inbox.</p>
            <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); submit(); }}>
              <SelectField label="Plot" options={plots} value={land} onChange={(event) => setLand(event.target.value)} placeholder="Choose a plot" required />
              <TextField label="Sample crop photo" type="file" accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)} required />
              <Button type="submit" size="sm" className="self-start" disabled={loading}>Send for officer review</Button>
              {message && <p role={message.error ? 'alert' : 'status'} className={message.error ? 'text-danger' : 'text-soft'}>{message.text}</p>}
            </form>
          </Card>
        </div>
      )}
    </>
  );
}
