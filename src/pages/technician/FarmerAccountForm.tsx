import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { SelectField, TextField } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { useRole } from '@/auth/RoleContext';
import { addTechnicianFarmer, technicianAreas, updateTechnicianFarmer } from '@/mock';
import { strings } from '@/strings';
import type { User } from '@/types';

export function FarmerAccountForm({
  farmer,
  onClose,
  onSaved,
}: {
  farmer?: User;
  onClose: () => void;
  onSaved: (name: string) => void;
}) {
  const { user } = useRole();
  const choices = technicianAreas(user);
  const [name, setName] = useState(farmer?.name ?? '');
  const [phone, setPhone] = useState(farmer?.phone ?? '');
  const [email, setEmail] = useState(farmer?.email ?? '');
  const [areaId, setAreaId] = useState(
    choices.find((area) => area.id === user.areaId)?.id ?? choices[0]?.id ?? '',
  );
  const [error, setError] = useState<string | null>(null);

  function submit() {
    const input = { name: name.trim(), phone: phone.trim(), email: email.trim() || null };
    const result = farmer ? updateTechnicianFarmer(farmer.id, input, user) : addTechnicianFarmer(input, areaId, user);
    setError(result);
    if (!result) onSaved(input.name);
  }

  return (
    <Modal open onClose={onClose} title={farmer ? 'Edit farmer account' : strings.technician.addFarmer}
      footer={
        <>
          <Button variant="light" size="sm" onClick={onClose}>{strings.common.cancel}</Button>
          <Button size="sm" onClick={submit}>{farmer ? strings.common.save : strings.technician.addFarmer}</Button>
        </>
      }>
      <div className="flex flex-col gap-4">
        <TextField label="Full name" value={name} onChange={(event) => setName(event.target.value)} />
        <TextField label="Phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
        <TextField label="Email (optional)" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        {!farmer && (
          <>
            <SelectField label={strings.common.area} value={areaId} onChange={(event) => setAreaId(event.target.value)}
              placeholder="Choose an area" options={choices.map((area) => ({ value: area.id, label: area.name }))} />
            <p className="text-soft text-xs">The farmer manages their own data-sharing consent.</p>
          </>
        )}
        {error && <p role="alert" className="text-danger text-sm">{error}</p>}
      </div>
    </Modal>
  );
}
