import { useState } from 'react';
import { Plus } from 'lucide-react';
import { CropTemplateDetails } from '@/components/crops/CropTemplateDetails';
import { PaddyScheduleEditor } from '@/components/crops/PaddyScheduleEditor';
import { isPaddy } from '@/lib/farmPlan';
import { CropTemplateList } from '@/components/crops/CropTemplateList';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { TextAreaField, TextField } from '@/components/ui/Form';
import { Toast, useToast } from '@/components/ui/Toast';
import { useRole } from '@/auth/RoleContext';
import { cropTemplates, saveCropTemplate, useStore } from '@/mock';
import { strings } from '@/strings';
import type { CropTemplate, CropTemplateInput } from '@/types';

type Editor = { id: string | null; seed?: CropTemplate };

export default function AdminCropTemplates() {
  const { user: actor } = useRole();
  useStore();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const template = cropTemplates.find((entry) => entry.id === selectedId);
  const canEdit = template?.status === 'draft' || template?.status === 'changes-requested';

  function save(input: CropTemplateInput, submit: boolean) {
    if (!editor) return 'Open the editor before saving.';
    const error = saveCropTemplate(editor.id, input, submit, actor);
    if (error) return error;
    setEditor(null);
    setSelectedId(null);
    toast.show(submit ? 'Sent to extension officers for review' : 'Crop template saved');
    return null;
  }

  return (
    <>
      <PageHeader
        title={strings.admin.cropsTitle}
        subtitle={strings.admin.cropsSubtitle}
        actions={
          <Button size="sm" onClick={() => setEditor({ id: null })}>
            <Plus className="size-4" /> Add template
          </Button>
        }
      />
      <CropTemplateList onOpen={setSelectedId} />

      <Drawer open={Boolean(template) && !editor} onClose={() => setSelectedId(null)}
        title={template ? `${template.cropName} · v${template.version}` : ''}>
        {template && (
          <>
            <CropTemplateDetails template={template} />
            <div className="mt-5">
              {canEdit && (
                <Button onClick={() => setEditor({ id: template.id, seed: template })}>Edit template</Button>
              )}
              {template.status === 'approved' && (
                <Button variant="light" onClick={() => setEditor({ id: null, seed: template })}>Start new version</Button>
              )}
            </div>
          </>
        )}
      </Drawer>
      {editor && (
        <Drawer open onClose={() => setEditor(null)}
          title={editor.id ? 'Edit crop template' : (editor.seed ? 'New template version' : 'Add crop template')}>
          <TemplateEditor editor={editor} onCancel={() => setEditor(null)} onSave={save} />
        </Drawer>
      )}
      <Toast message={toast.message} onDismiss={toast.dismiss} />
    </>
  );
}

function TemplateEditor({
  editor,
  onCancel,
  onSave,
}: {
  editor: Editor;
  onCancel: () => void;
  onSave: (input: CropTemplateInput, submit: boolean) => string | null;
}) {
  const [fields, setFields] = useState<CropTemplateInput>({
    cropName: editor.seed?.cropName ?? '',
    version: editor.id ? (editor.seed?.version ?? '') : '',
    source: editor.seed?.source ?? '',
    stageGuidance: editor.seed?.stageGuidance ?? '',
    taskGuidance: editor.seed?.taskGuidance ?? '',
    paddyRules: editor.seed?.paddyRules ?? [],
  });
  const [error, setError] = useState<string | null>(null);
  const update = (key: keyof CropTemplateInput, value: string) =>
    setFields((previous) => ({ ...previous, [key]: value }));

  return (
    <form className="flex flex-col gap-4" onSubmit={(event) => {
      event.preventDefault();
      setError(onSave(fields, true));
    }}>
      {editor.seed?.status === 'changes-requested' && editor.seed.review?.note && (
        <div className="bg-section-light rounded-panel p-3 text-sm">
          <p className="font-medium">Officer feedback</p>
          <p className="text-soft break-words whitespace-pre-wrap">{editor.seed.review.note}</p>
        </div>
      )}
      <TextField label="Crop name" value={fields.cropName} onChange={(event) => update('cropName', event.target.value)} />
      <TextField label="Version" value={fields.version} onChange={(event) => update('version', event.target.value)} placeholder="1.0" />
      <TextField label="Source guide" hint="Include the Department of Agriculture guide title, edition, and reference."
        value={fields.source} onChange={(event) => update('source', event.target.value)} />
      <TextAreaField label="Growth stages and timing" hint="List stages and the timing rule for each, such as a heat-unit threshold."
        rows={4} value={fields.stageGuidance} onChange={(event) => update('stageGuidance', event.target.value)} />
      <TextAreaField label="Tasks, dependencies and quantities" hint="Include timing, dependencies, quantities per acre where applicable, and any safety notes."
        rows={5} value={fields.taskGuidance} onChange={(event) => update('taskGuidance', event.target.value)} />
      {isPaddy(fields) && <PaddyScheduleEditor rules={fields.paddyRules ?? []}
        onChange={(paddyRules) => setFields((previous) => ({ ...previous, paddyRules }))} />}
      {error && <p role="alert" className="text-danger text-sm">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm">Submit for review</Button>
        <Button type="button" size="sm" variant="light" onClick={() => setError(onSave(fields, false))}>Save draft</Button>
        <Button type="button" size="sm" variant="light" onClick={onCancel}>{strings.common.cancel}</Button>
      </div>
    </form>
  );
}
