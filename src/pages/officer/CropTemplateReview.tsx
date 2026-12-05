import { useState } from 'react';
import { CropTemplateDetails } from '@/components/crops/CropTemplateDetails';
import { CropTemplateList } from '@/components/crops/CropTemplateList';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { TextAreaField } from '@/components/ui/Form';
import { Toast, useToast } from '@/components/ui/Toast';
import { useRole } from '@/auth/RoleContext';
import { cropTemplates, reviewCropTemplate, useStore } from '@/mock';
import { strings } from '@/strings';

export default function OfficerCropTemplateReview() {
  const { user: actor } = useRole();
  useStore();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const template = cropTemplates.find((entry) => entry.id === selectedId && entry.status !== 'draft');

  function open(id: string) {
    setSelectedId(id);
    setNote('');
    setError(null);
  }

  function decide(decision: 'approved' | 'changes-requested') {
    if (!template) return;
    const result = reviewCropTemplate(template.id, decision, note, actor);
    setError(result);
    if (result) return;
    setSelectedId(null);
    toast.show(decision === 'approved' ? 'Crop template approved' : 'Template returned to the admin with feedback');
  }

  return (
    <>
      <PageHeader title={strings.officer.cropReviewTitle} subtitle={strings.officer.cropReviewSubtitle} />
      <CropTemplateList officer onOpen={open} />
      <Drawer open={Boolean(template)} onClose={() => setSelectedId(null)}
        title={template ? `${template.cropName} · v${template.version}` : ''}>
        {template && (
          <>
            <CropTemplateDetails template={template} />
            {template.status === 'pending' && (
              <div className="border-card-line mt-5 flex flex-col gap-3 border-t pt-4">
                <p className="text-soft text-sm">
                  Check the stages, timing rules, tasks, quantities and safety notes against the source guide.
                  Approval records this version as eligible for use in future farm plans.
                </p>
                <TextAreaField label="Review notes" hint="Required when requesting changes."
                  rows={4} value={note} onChange={(event) => setNote(event.target.value)} />
                {error && <p role="alert" className="text-danger text-sm">{error}</p>}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => decide('approved')}>Approve version</Button>
                  <Button size="sm" variant="light" onClick={() => decide('changes-requested')}>Request changes</Button>
                </div>
              </div>
            )}
          </>
        )}
      </Drawer>
      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}
