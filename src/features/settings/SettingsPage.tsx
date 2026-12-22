import { ApiErrorState } from '@/components/data/ApiErrorState';
import { PageHeader } from '@/components/layout/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { useAdminSettings } from '@/lib/api/endpoints/adminSettings';

import { EmailTemplatesPanel } from './EmailTemplatesPanel';
import { SettingsSectionForm } from './SettingsSectionForm';
import { SETTINGS_SECTIONS } from './settingsSections';

export function SettingsPage() {
  const query = useAdminSettings();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform settings"
        description="Change platform behaviour without a deployment. Every change is written to the audit log."
      />
      {query.isPending ? (
        <div className="space-y-3" aria-busy="true">
          <Skeleton className="h-10 w-full max-w-xl" />
          <Skeleton className="h-48 w-full max-w-xl" />
        </div>
      ) : query.error ? (
        <ApiErrorState
          error={query.error}
          title="Couldn't load settings"
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      ) : (
        <Tabs defaultValue={SETTINGS_SECTIONS[0].id}>
          <TabsList aria-label="Settings sections">
            {SETTINGS_SECTIONS.map((section) => (
              <TabsTrigger key={section.id} value={section.id}>
                {section.label}
              </TabsTrigger>
            ))}
            <TabsTrigger value="email">Email templates</TabsTrigger>
          </TabsList>
          {SETTINGS_SECTIONS.map((section) => (
            <TabsContent key={section.id} value={section.id}>
              <SettingsSectionForm section={section} values={query.data.values} />
            </TabsContent>
          ))}
          <TabsContent value="email">
            <EmailTemplatesPanel />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
