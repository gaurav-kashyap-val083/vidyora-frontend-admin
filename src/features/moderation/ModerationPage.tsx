import { useSearchParams } from 'react-router-dom';

import { PageHeader } from '@/components/layout/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';

import { CasesPanel } from './CasesPanel';
import { VideosPanel } from './VideosPanel';

export function ModerationPage() {
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'videos' ? 'videos' : 'cases';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Moderation"
        description="Review reported content and act on videos directly. Every action needs a reason."
      />
      <Tabs
        value={view}
        onValueChange={(next) =>
          setParams(next === 'videos' ? { view: 'videos' } : {}, { replace: true })
        }
      >
        <TabsList aria-label="Moderation views">
          <TabsTrigger value="cases">Case queue</TabsTrigger>
          <TabsTrigger value="videos">Videos</TabsTrigger>
        </TabsList>
        <TabsContent value="cases">
          <CasesPanel />
        </TabsContent>
        <TabsContent value="videos">
          <VideosPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
