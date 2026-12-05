import { Button } from '@/components/ui/Button';
import { SelectField, TextAreaField, TextField } from '@/components/ui/Form';
import { STAGES, stageLabel } from '@/lib/cultivation';
import type { GrowthStage, PaddyTaskRule } from '@/types';

export function PaddyScheduleEditor({ rules, onChange }: {
  rules: PaddyTaskRule[];
  onChange: (rules: PaddyTaskRule[]) => void;
}) {
  function patch(id: string, fields: Partial<PaddyTaskRule>) {
    onChange(rules.map((rule) => rule.id === id ? { ...rule, ...fields } : rule));
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-sm font-medium">Paddy task schedule</legend>
      <p className="text-soft text-xs">Use only the timing and quantities from your cited guide. Day 0 is the planting date.</p>
      {rules.map((rule, index) => (
        <div className="border-card-line rounded-panel flex flex-col gap-3 border p-3" key={rule.id}>
          <TextField label={`Task ${index + 1} title`} value={rule.title}
            onChange={(event) => patch(rule.id, { title: event.target.value })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField label="Stage" value={rule.stage} options={STAGES.map((value) => ({ value, label: stageLabel(value) }))}
              onChange={(event) => patch(rule.id, { stage: event.target.value as GrowthStage })} />
            <TextField type="number" label="Day offset" value={rule.dayOffset}
              onChange={(event) => patch(rule.id, { dayOffset: Number(event.target.value) })} />
            <TextField type="number" label="Quantity per acre (optional)" value={rule.quantityPerAcre ?? ''} min={0} step="any"
              onChange={(event) => patch(rule.id, { quantityPerAcre: event.target.value ? Number(event.target.value) : undefined })} />
            <TextField label="Unit (optional)" value={rule.unit ?? ''}
              onChange={(event) => patch(rule.id, { unit: event.target.value })} />
          </div>
          <TextAreaField label="Instructions and safety notes" rows={2} value={rule.instructions}
            onChange={(event) => patch(rule.id, { instructions: event.target.value })} />
          {index > 0 && (
            <SelectField label="Depends on" placeholder="None" value={rule.dependsOn ?? ''}
              options={rules.slice(0, index).map((task, i) => ({ value: task.id, label: task.title || `Task ${i + 1}` }))}
              onChange={(event) => patch(rule.id, { dependsOn: event.target.value || undefined })} />
          )}
          <Button type="button" size="sm" variant="light" className="self-start"
            onClick={() => onChange(rules.filter((task) => task.id !== rule.id)
              .map((task) => task.dependsOn === rule.id ? { ...task, dependsOn: undefined } : task))}>
            Remove task {index + 1}
          </Button>
        </div>
      ))}
      <Button type="button" variant="light" size="sm" className="self-start"
        onClick={() => onChange([...rules, { id: crypto.randomUUID(), title: '', stage: 'sowing', dayOffset: 0, instructions: '' }])}>
        Add scheduled task
      </Button>
    </fieldset>
  );
}
