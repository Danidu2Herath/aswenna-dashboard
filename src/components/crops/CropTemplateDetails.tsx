import { CropTemplateStatusChip } from './CropTemplateList';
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
    </div>
  );
}
