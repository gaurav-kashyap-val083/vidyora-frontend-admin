import { zodResolver } from '@/lib/forms/zodResolver';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { ApiErrorState } from '@/components/data/ApiErrorState';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { adminToast } from '@/components/ui/adminToast';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminErrors';
import {
  useEmailTemplate,
  useEmailTemplates,
  useUpdateEmailTemplate,
  type EmailTemplateOut,
} from '@/lib/api/endpoints/adminSettings';
import { ApiClientError } from '@/lib/api/client';
import { RoleGate } from '@/lib/roles';

import { TemplateTestSend } from './TemplateTestSend';

const schema = z.object({
  subject: z
    .string()
    .trim()
    .min(1, 'Add a subject line.')
    .max(200, 'Keep it under 200 characters.'),
  body_mjml: z.string().min(1, "The body can't be empty.").max(100_000, 'The body is too long.'),
});
type FormValues = z.infer<typeof schema>;

function TemplateEditor({ template }: { template: EmailTemplateOut }) {
  const update = useUpdateEmailTemplate();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { subject: template.subject, body_mjml: template.body_mjml },
  });
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  const bodyField = form.register('body_mjml');

  const insertVariable = (name: string) => {
    const el = bodyRef.current;
    const token = `{{ ${name} }}`;
    const current = form.getValues('body_mjml');
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? current.length;
    form.setValue('body_mjml', `${current.slice(0, start)}${token}${current.slice(end)}`, {
      shouldDirty: true,
    });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const submit = form.handleSubmit(async (values) => {
    try {
      await update.mutateAsync({ key: template.key, body: values });
      adminToast.success('Template saved', `Updated ${formatDateTime(new Date().toISOString())}`);
      form.reset(values);
    } catch (error) {
      adminToast.error("Couldn't save the template", adminErrorMessage(error));
    }
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input
        label="Subject"
        {...form.register('subject')}
        error={form.formState.errors.subject?.message}
      />
      <div className="space-y-2">
        <p className="text-xs font-medium text-fg">Variables</p>
        <ul className="flex flex-wrap gap-2" aria-label="Template variables">
          {template.variables.map((name) => (
            <li key={name}>
              <Button
                size="sm"
                variant="secondary"
                className="font-mono"
                onClick={() => insertVariable(name)}
                aria-label={`Insert variable ${name}`}
              >
                {`{{ ${name} }}`}
              </Button>
            </li>
          ))}
        </ul>
      </div>
      <Textarea
        label="Body (MJML)"
        hint="A full MJML document. Only the variables above are allowed."
        rows={16}
        className="font-mono text-[13px]"
        spellCheck={false}
        {...bodyField}
        ref={(node) => {
          bodyField.ref(node);
          bodyRef.current = node;
        }}
        error={form.formState.errors.body_mjml?.message}
      />
      <p className="text-xs text-fg-muted">Last saved {formatDateTime(template.updated_at)}.</p>
      <Button type="submit" loading={update.isPending}>
        Save template
      </Button>
    </form>
  );
}

export function EmailTemplatesPanel() {
  const list = useEmailTemplates();
  const [key, setKey] = useState<string | null>(null);
  const query = useEmailTemplate(key);

  const notFound = query.error instanceof ApiClientError && query.error.status === 404;

  return (
    <div className="max-w-3xl space-y-4">
      <p className="text-sm text-fg-muted">
        Edit the subject and MJML body of a transactional email, or send yourself a test copy with
        sample values.
      </p>
      {list.isPending ? (
        <div className="space-y-2" aria-busy="true" aria-label="Loading email templates">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : list.error ? (
        <ApiErrorState
          error={list.error}
          title="Couldn't load the email templates"
          onRetry={() => void list.refetch()}
          retrying={list.isFetching}
        />
      ) : list.data.length === 0 ? (
        <EmptyState
          headingLevel="h3"
          title="No email templates yet"
          description="Templates appear here once the platform has transactional emails set up."
        />
      ) : (
        <ul aria-label="Email templates" className="space-y-2">
          {list.data.map((template) => (
            <li
              key={template.key}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-surface p-4"
            >
              <div className="min-w-0">
                <p className="font-mono text-[13px] text-fg">{template.key}</p>
                <p className="mt-0.5 text-sm text-fg">{template.subject}</p>
                <p className="mt-1 text-xs text-fg-muted">
                  {template.variables.length} variable
                  {template.variables.length === 1 ? '' : 's'} · updated{' '}
                  {formatDateTime(template.updated_at)}
                </p>
              </div>
              <div className="flex flex-col items-start gap-2 sm:items-end">
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={key === template.key ? 'primary' : 'secondary'}
                    aria-pressed={key === template.key}
                    aria-label={`Edit template ${template.key}`}
                    onClick={() => setKey(template.key)}
                  >
                    Edit
                  </Button>
                  <RoleGate minRole="super_admin" allow={['super_admin']}>
                    <TemplateTestSend templateKey={template.key} />
                  </RoleGate>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {key && query.isPending && query.fetchStatus !== 'idle' ? (
        <Skeleton className="h-64 w-full" />
      ) : null}
      {notFound ? (
        <Alert variant="warning">
          No template with the key "{key}". Refresh the list and try again.
        </Alert>
      ) : null}
      {query.error && !notFound ? (
        <ApiErrorState
          error={query.error}
          title="Couldn't load this template"
          onRetry={() => void query.refetch()}
        />
      ) : null}
      {query.data ? (
        <TemplateEditor key={`${query.data.key}-${query.data.updated_at}`} template={query.data} />
      ) : null}
    </div>
  );
}
