import { describe, expect, it } from 'vitest';
import { schedulePaddyTasks, validatePaddyRules } from './farmPlan';
import type { PaddyTaskRule } from '@/types';

const rules: PaddyTaskRule[] = [
  { id: 'first', title: 'Record field conditions', stage: 'land-prep', dayOffset: -1, instructions: 'Log observations.' },
  { id: 'next', title: 'Review the field log', stage: 'sowing', dayOffset: 2, instructions: 'Review before the next visit.',
    dependsOn: 'first', quantityPerAcre: 2, unit: 'samples' },
];

describe('paddy pilot schedule', () => {
  it('handles dates across a leap day and scales per-acre quantities to the plot', () => {
    const result = schedulePaddyTasks(rules, '2028-02-28', 2);
    expect(result.tasks?.map((task) => task.dueOn)).toEqual(['2028-02-27', '2028-03-01']);
    expect(result.tasks?.[1].totalQuantity).toBeCloseTo(9.8842);
    expect(result.tasks?.[1].dependsOn).toBe('first');
  });

  it('rejects a nonexistent planting date and invalid task rules', () => {
    expect(schedulePaddyTasks(rules, '2027-02-29', 1).error).toMatch(/planting date/);
    expect(validatePaddyRules([{ ...rules[0], dependsOn: 'next' }, rules[1]])).toMatch(/earlier task/);
    expect(validatePaddyRules([rules[0], { ...rules[1], quantityPerAcre: 0 }])).toMatch(/positive rate/);
  });
});
