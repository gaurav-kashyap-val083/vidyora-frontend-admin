import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

import { SelectField } from '@/components/layout/FormFields';
import { PageHeader } from '@/components/layout/PageHeader';
import { UnderlineTabs } from '@/components/layout/UnderlineTabs';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminToast } from '@/components/ui/adminToast';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { EmailTemplateForm } from '@/features/settings/EmailTemplateForm';
import { MaintenanceSection } from '@/features/settings/MaintenanceSection';
import { ApiClientError } from '@/lib/api/client';
import { adminPanelApi, type SiteSetting } from '@/lib/api/endpoints/adminPanel';
import { hasStaffPermission } from '@/lib/auth/permissions';
import { getErrorMessage } from '@/lib/utils/format';

const TEMPLATE_KEY = 'welcome';

type SettingsTab = 'general' | 'branding' | 'uploads' | 'feature_flags' | 'maintenance' | 'email';

function findSetting(items: SiteSetting[], key: string): string {
  const match = items.find((item) => item.key === key);
  if (!match || match.value == null) return '';
  return typeof match.value === 'string' ? match.value : JSON.stringify(match.value);
}

export function SettingsPage() {
  const { data: me } = useAdminMe();
  const canWrite = hasStaffPermission(me, 'settings.write');
  const [tab, setTab] = useState<SettingsTab>('general');

  const settings = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: ({ signal }) => adminPanelApi.getSettings(signal),
  });
  const template = useQuery({
    queryKey: ['admin', 'email-template', TEMPLATE_KEY],
    queryFn: ({ signal }) => adminPanelApi.getEmailTemplate(TEMPLATE_KEY, signal),
  });

  const items = useMemo(() => settings.data?.items ?? [], [settings.data?.items]);
  const [platformName, setPlatformName] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [defaultCurrency, setDefaultCurrency] = useState('');

  const resolvedPlatformName = platformName || findSetting(items, 'platform_name');
  const resolvedSupportEmail = supportEmail || findSetting(items, 'support_email');
  const resolvedCurrency = defaultCurrency || findSetting(items, 'default_currency');

  const settingsError = getErrorMessage(settings.error);
  const templateError = getErrorMessage(template.error);
  const templateMissing = template.error instanceof ApiClientError && template.error.status === 404;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Settings"
        title="Platform settings"
        description="Change platform behaviour without a deployment. Every change is written to the audit log."
      />

      <UnderlineTabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'general', label: 'General' },
          { id: 'branding', label: 'Branding' },
          { id: 'uploads', label: 'Uploads' },
          { id: 'feature_flags', label: 'Feature flags' },
          { id: 'maintenance', label: 'Maintenance' },
          { id: 'email', label: 'Email templates' },
        ]}
      />

      {!canWrite ? <Alert>You have read-only access to settings.</Alert> : null}
      {settingsError ? <Alert variant="error">{settingsError}</Alert> : null}
      {settings.isPending ? <p className="text-sm text-fg-muted">Loading settings...</p> : null}

      <div className={tab === 'general' ? 'max-w-lg space-y-4' : 'hidden'}>
        <p className="text-xs text-fg-muted">Names and contact details shown across the product.</p>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            adminToast.info(
              'General settings endpoint not available',
              'The backend PATCH /admin/settings endpoint currently supports maintenance_mode and maintenance_message.',
            );
          }}
        >
          <Input
            label="Platform name"
            hint="Leave empty to use the default."
            disabled={!canWrite}
            value={resolvedPlatformName}
            onChange={(event) => setPlatformName(event.target.value)}
          />
          <Input
            label="Support email"
            hint="Leave empty to use the default."
            type="email"
            disabled={!canWrite}
            value={resolvedSupportEmail}
            onChange={(event) => setSupportEmail(event.target.value)}
          />
          <SelectField
            label="Default currency"
            disabled={!canWrite}
            value={resolvedCurrency}
            onChange={(event) => setDefaultCurrency(event.target.value)}
          >
            <option value="">Use default</option>
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </SelectField>
          {canWrite ? <Button type="submit">Save general</Button> : null}
        </form>
      </div>

      <div className={tab === 'branding' ? 'max-w-lg space-y-3' : 'hidden'}>
        <div className="rounded-xl border border-line bg-surface p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-fg">Branding</h2>
          <p className="mt-1 text-xs text-fg-muted">
            Brand colour tokens and typography are configured in the frontend theme. Dynamic
            branding overrides are not yet exposed via `/admin/settings`.
          </p>
        </div>
      </div>

      <div className={tab === 'uploads' ? 'max-w-lg space-y-3' : 'hidden'}>
        <div className="rounded-xl border border-line bg-surface p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-fg">Uploads</h2>
          <p className="mt-1 text-xs text-fg-muted">
            Per-plan storage quotas and upload limits are managed under Plans &amp; pricing.
          </p>
        </div>
      </div>

      <div className={tab === 'feature_flags' ? 'max-w-xl space-y-3' : 'hidden'}>
        <div className="rounded-xl border border-line bg-surface p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-fg">Feature flags</h2>
          {items.length === 0 ? (
            <p className="mt-1 text-xs text-fg-muted">No dynamic site setting keys configured.</p>
          ) : (
            <dl className="mt-3 divide-y divide-line/80 text-sm">
              {items.map((item) => (
                <div key={item.key} className="flex items-start justify-between gap-4 py-2.5">
                  <div>
                    <dt className="font-mono text-xs font-medium text-fg">{item.key}</dt>
                    {item.description ? (
                      <dd className="text-xs text-fg-muted">{item.description}</dd>
                    ) : null}
                  </div>
                  <dd className="font-mono text-xs text-fg-muted">{JSON.stringify(item.value)}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      <div className={tab === 'maintenance' ? 'max-w-xl' : 'hidden'}>
        {settings.data ? <MaintenanceSection settings={settings.data} canWrite={canWrite} /> : null}
      </div>

      <div className={tab === 'email' ? 'max-w-2xl' : 'hidden'}>
        <section className="space-y-3 rounded-xl border border-line bg-surface p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-fg">Welcome email</h2>
          {templateMissing ? (
            <Alert>
              The welcome email template is not configured yet. Run the platform seed script (
              <code className="text-xs">python -m scripts.seed</code>) or ask an engineer to create
              the <code className="text-xs">welcome</code> template in the database.
            </Alert>
          ) : null}
          {templateError && !templateMissing ? (
            <Alert variant="error">{templateError}</Alert>
          ) : null}
          {template.isPending ? <p className="text-sm text-fg-muted">Loading template...</p> : null}
          {template.data ? (
            <EmailTemplateForm template={template.data} canWrite={canWrite} />
          ) : null}
        </section>
      </div>
    </div>
  );
}
