import { STAGES } from '@/lib/cultivation';
import type { CropTemplate, FarmPlanTask, PaddyTaskRule } from '@/types';

const HECTARES_TO_ACRES = 2.4710538147;

export function isPaddy(template: Pick<CropTemplate, 'cropName'>): boolean {
  return template.cropName.trim().toLowerCase() === 'paddy';
}

export function validatePaddyRules(rules: PaddyTaskRule[]): string | null {
  if (rules.length === 0) return 'Add at least one scheduled paddy task.';
  if (new Set(rules.map((rule) => rule.id)).size !== rules.length) return 'Each task needs a unique ID.';
  for (const [index, rule] of rules.entries()) {
    if (!rule.title.trim() || !rule.instructions.trim()) return `Enter a title and instructions for task ${index + 1}.`;
    if (!STAGES.includes(rule.stage)) return `Choose a growth stage for task ${index + 1}.`;
    if (!Number.isSafeInteger(rule.dayOffset)) return `Enter a whole day offset for task ${index + 1}.`;
    if (rule.quantityPerAcre !== undefined) {
      if (!Number.isFinite(rule.quantityPerAcre) || rule.quantityPerAcre <= 0 || !rule.unit?.trim()) {
        return `Enter a positive rate and a unit for task ${index + 1}.`;
      }
    } else if (rule.unit?.trim()) {
      return `Enter a rate per acre or clear the unit for task ${index + 1}.`;
    }
    if (rule.dependsOn) {
      const prerequisite = rules.slice(0, index).find((other) => other.id === rule.dependsOn);
      if (!prerequisite || prerequisite.dayOffset > rule.dayOffset) {
        return `Task ${index + 1} must depend on an earlier task scheduled on or before it.`;
      }
    }
  }
  return null;
}

export function schedulePaddyTasks(
  rules: PaddyTaskRule[],
  plantedOn: string,
  areaHectares: number,
): { tasks: FarmPlanTask[]; error?: never } | { error: string; tasks?: never } {
  const date = new Date(`${plantedOn}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(plantedOn) || !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== plantedOn || date.getUTCFullYear() < 1) {
    return { error: 'Enter a valid planting date.' };
  }
  if (!Number.isFinite(areaHectares) || areaHectares <= 0) return { error: 'The plot needs a valid area.' };
  const error = validatePaddyRules(rules);
  if (error) return { error };
  const tasks: FarmPlanTask[] = [];
  for (const rule of [...rules].sort((a, b) => a.dayOffset - b.dayOffset)) {
    const due = new Date(date.getTime());
    due.setUTCDate(date.getUTCDate() + rule.dayOffset);
    if (!Number.isFinite(due.getTime()) || due.getUTCFullYear() < 1 || due.getUTCFullYear() > 9999) {
      return { error: `The schedule for “${rule.title}” falls outside the calendar.` };
    }
    const total = rule.quantityPerAcre === undefined ? undefined : rule.quantityPerAcre * areaHectares * HECTARES_TO_ACRES;
    if (total !== undefined && !Number.isFinite(total)) {
      return { error: `The plot quantity for “${rule.title}” is outside the supported range.` };
    }
    tasks.push({ ...rule, dueOn: due.toISOString().slice(0, 10), totalQuantity: total });
  }
  return { tasks };
}
