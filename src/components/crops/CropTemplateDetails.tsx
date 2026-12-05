import { CropTemplateStatusChip } from './CropTemplateList';
import { stageLabel } from '@/lib/cultivation';
import { formatDate } from '@/lib/format';
import type { CropTemplate } from '@/types';

export function CropTemplateDetails({ template }: { template: CropTemplate }) {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div><CropTemplateStatusChip status={template.status} /></div>
      <dl className="flex flex-col gap-3">
        <div>
          <dt className="font-medium">Source guide</dt>
          <dd className="text-soft break-words">{template.source || 'Source guide not recorded.'}</dd>
        </div>
        {template.submittedAt && (
          <div>
            <dt className="font-medium">Submitted for review</dt>
            <dd className="text-soft">
              {formatDate(template.submittedAt)}{template.submittedBy && ` · ${template.submittedBy}`}
            </dd>
          </div>
        )}
        {template.review && (
          <div>
            <dt className="font-medium">{template.status === 'approved' ? 'Approval' : 'Previous review'}</dt>
            <dd className="text-soft">{template.review.reviewer} · {formatDate(template.review.at)}</dd>
            {template.review.note && <dd className="text-soft mt-1 break-words whitespace-pre-wrap">{template.review.note}</dd>}
          </div>
        )}
      </dl>
      {template.legacyCounts && (!template.stageGuidance || !template.taskGuidance) && (
        <p className="text-soft">{template.legacyCounts.stages} stages and {template.legacyCounts.tasks} tasks in the imported summary.</p>
      )}
      <section>
        <h3 className="font-medium">Growth stages and timing</h3>
        <p className="text-soft mt-1 break-words whitespace-pre-wrap">{template.stageGuidance || 'No stage guidance recorded.'}</p>
      </section>
      <section>
        <h3 className="font-medium">Tasks, dependencies and quantities</h3>
        <p className="text-soft mt-1 break-words whitespace-pre-wrap">{template.taskGuidance || 'No task guidance recorded.'}</p>
      </section>
      {Boolean(template.paddyRules?.length) && (
        <section>
          <h3 className="font-medium">Scheduled paddy tasks</h3>
          <ol className="mt-2 flex flex-col gap-2">
            {template.paddyRules?.map((rule) => (
              <li key={rule.id} className="border-card-line rounded-tile border p-3">
                <p className="font-medium">{rule.title}</p>
                <p className="text-soft">Day {rule.dayOffset} · {stageLabel(rule.stage)}
                  {rule.quantityPerAcre === undefined ? '' : ` · ${rule.quantityPerAcre} ${rule.unit}/acre`}
                </p>
                {rule.dependsOn && <p className="text-soft">After {template.paddyRules?.find((task) => task.id === rule.dependsOn)?.title}</p>}
                <p className="mt-1 whitespace-pre-wrap">{rule.instructions}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
