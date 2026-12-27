import { useQuery } from '@tanstack/react-query';

import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { EmailTemplateForm } from '@/features/settings/EmailTemplateForm';
import { MaintenanceSection } from '@/features/settings/MaintenanceSection';
import { ApiClientError } from '@/lib/api/client';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { getErrorMessage } from '@/lib/utils/format';

const TEMPLATE_KEY = 'welcome';

export function SettingsPage() {
  const { data: me } = useAdminMe();
  const canWrite = hasStaffPermission(me, 'settings.write');
  const settings = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: ({ signal }) => adminPanelApi.getSettings(signal),
  });
  const template = useQuery({
    queryKey: ['admin', 'email-template', TEMPLATE_KEY],
    queryFn: ({ signal }) => adminPanelApi.getEmailTemplate(TEMPLATE_KEY, signal),
  });
  const settingsError = getErrorMessage(settings.error);
  const templateError = getErrorMessage(template.error);
  const templateMissing = template.error instanceof ApiClientError && template.error.status === 404;

  return (
    <div className="space-y-6">
      <PageHeader
        screen="S-43"
        title="Platform settings"
        description="Maintenance mode and transactional email templates."
      />
      {!canWrite ? <Alert>You have read-only access to settings.</Alert> : null}
      {settingsError ? <Alert variant="error">{settingsError}</Alert> : null}
      {settings.isPending ? <p className="text-sm text-fg-muted">Loading settings...</p> : null}
      {settings.data ? <MaintenanceSection settings={settings.data} canWrite={canWrite} /> : null}

      <section className="space-y-3 rounded-xl border border-line bg-surface p-5 shadow-xs">
        <h2 className="text-sm font-semibold text-fg">Welcome email</h2>
        {templateMissing ? (
          <Alert>
            The welcome email template is not configured yet. Run the platform seed script (
            <code className="text-xs">python -m scripts.seed</code>) or ask an engineer to create
            the <code className="text-xs">welcome</code> template in the database.
          </Alert>
        ) : null}
        {templateError && !templateMissing ? <Alert variant="error">{templateError}</Alert> : null}
        {template.isPending ? <p className="text-sm text-fg-muted">Loading template...</p> : null}
        {template.data ? <EmailTemplateForm template={template.data} canWrite={canWrite} /> : null}
      </section>
    </div>
  );
}
