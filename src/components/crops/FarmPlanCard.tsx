import { Card, CardHeader } from '@/components/ui/Card';
import { stageLabel } from '@/lib/cultivation';
import type { FarmPlan } from '@/types';

const quantity = new Intl.NumberFormat('en', { maximumSignificantDigits: 5 });

export function FarmPlanCard({ plan }: { plan: FarmPlan }) {
  return (
    <Card>
      <CardHeader title={plan.plotName} subtitle={`Paddy · Planted ${plan.plantedOn} · Template v${plan.templateVersion}`} />
      <p className="text-soft mb-4 text-sm">Source: {plan.source}</p>
      <ol className="divide-card-line divide-y">
        {plan.tasks.map((task) => (
          <li key={task.id} className="grid gap-1 py-3 text-sm sm:grid-cols-[8rem_1fr]">
            <time className="font-medium tabular" dateTime={task.dueOn}>{task.dueOn}</time>
            <div>
              <p className="font-medium">{task.title}</p>
              <p className="text-soft">{stageLabel(task.stage)}
                {task.totalQuantity === undefined ? '' : ` · ${quantity.format(task.totalQuantity)} ${task.unit} for this plot`}
              </p>
              <p className="whitespace-pre-wrap">{task.instructions}</p>
              {task.dependsOn && (
                <p className="text-soft text-xs">Complete {plan.tasks.find((rule) => rule.id === task.dependsOn)?.title} first.</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
