import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { TextAreaField } from '@/components/layout/FormFields';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { TestEmailForm } from '@/features/settings/TestEmailForm';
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
  const [body, setBody] = useState(template.body_mjml);
  const save = useMutation({
    mutationFn: () => adminPanelApi.updateEmailTemplate(template.key, { subject, body_mjml: body }),
    onSuccess: (next) => {
      queryClient.setQueryData(['admin', 'email-template', template.key], next);
    },
  });
  const error = getErrorMessage(save.error);

  return (
    <div className="space-y-3">
      {error ? <Alert variant="error">{error}</Alert> : null}
      {save.isSuccess ? <Alert variant="success">Template saved.</Alert> : null}
      <p className="text-xs text-fg-muted">Variables: {template.variables.join(', ') || 'none'}</p>
      <Input
        label="Subject"
        maxLength={200}
        disabled={!canWrite}
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
      />
      <TextAreaField
        label="Body (MJML)"
        rows={14}
        className="font-mono"
        disabled={!canWrite}
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />
      {canWrite ? (
        <>
          <Button
            loading={save.isPending}
            disabled={!subject.trim() || !body.trim()}
            onClick={() => save.mutate()}
          >
            Save template
          </Button>
          <TestEmailForm templateKey={template.key} />
        </>
      ) : null}
    </div>
  );
}
