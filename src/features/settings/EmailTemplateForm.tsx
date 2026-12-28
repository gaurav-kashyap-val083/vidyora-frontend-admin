import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmailBodyEditor, type EmailBodyEditorHandle } from '@/features/settings/EmailBodyEditor';
import { TestEmailForm } from '@/features/settings/TestEmailForm';
import { hasEmailContent, htmlToMjml, mjmlToHtml } from '@/features/settings/emailBody';
import { adminPanelApi, type EmailTemplate } from '@/lib/api/endpoints/adminPanel';
import { getErrorMessage } from '@/lib/utils/format';

export function EmailTemplateForm({
  template,
  canWrite,
}: {
  template: EmailTemplate;
  canWrite: boolean;
}) {
  const queryClient = useQueryClient();
  const [subject, setSubject] = useState(template.subject);
  const initialBody = useMemo(() => mjmlToHtml(template.body_mjml), [template.body_mjml]);
  const [body, setBody] = useState(initialBody);
  const editorRef = useRef<EmailBodyEditorHandle>(null);
  const save = useMutation({
    mutationFn: () =>
      adminPanelApi.updateEmailTemplate(template.key, { subject, body_mjml: htmlToMjml(body) }),
    onSuccess: (next) => {
      queryClient.setQueryData(['admin', 'email-template', template.key], next);
    },
  });
  const error = getErrorMessage(save.error);

  return (
    <div className="space-y-5">
      {error ? <Alert variant="error">{error}</Alert> : null}
      {save.isSuccess ? <Alert variant="success">Template saved.</Alert> : null}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <Input
            label="Subject"
            maxLength={200}
            disabled={!canWrite}
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
          <EmailBodyEditor
            ref={editorRef}
            label="Body"
            initialHtml={initialBody}
            disabled={!canWrite}
            onChange={setBody}
          />
        </div>
        <aside className="space-y-4 rounded-xl border border-line bg-surface p-5 shadow-xs">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-fg">Variables</h3>
            {template.variables.length === 0 ? (
              <p className="text-xs text-fg-muted">No variables for this template.</p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {template.variables.map((variable) => (
                  <li key={variable}>
                    {canWrite ? (
                      <button
                        type="button"
                        title="Insert into body"
                        className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => editorRef.current?.insertText(`{{${variable}}}`)}
                      >
                        <Badge variant="primary" className="font-mono">{`{{${variable}}}`}</Badge>
                      </button>
                    ) : (
                      <Badge variant="primary" className="font-mono">{`{{${variable}}}`}</Badge>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {canWrite ? <TestEmailForm templateKey={template.key} /> : null}
        </aside>
      </div>
      {canWrite ? (
        <div className="flex justify-end">
          <Button
            loading={save.isPending}
            disabled={!subject.trim() || !hasEmailContent(body)}
            onClick={() => save.mutate()}
          >
            Save template
          </Button>
        </div>
      ) : null}
    </div>
  );
}
