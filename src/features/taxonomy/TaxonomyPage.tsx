import { Lock } from 'lucide-react';

import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { RoleGate } from '@/lib/roles';

import { CategoriesPanel } from './CategoriesPanel';
import { HandlesPanel } from './HandlesPanel';
import { TagsPanel } from './TagsPanel';

export function TaxonomyPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories and tags"
        description="Keep the catalogue tidy: categories, tag merges and reserved handles."
      />
      <Tabs defaultValue="categories">
        <TabsList aria-label="Taxonomy sections">
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="tags">Tags</TabsTrigger>
          <TabsTrigger value="handles">Reserved handles</TabsTrigger>
        </TabsList>
        <TabsContent value="categories">
          <CategoriesPanel />
        </TabsContent>
        <TabsContent value="tags">
          <TagsPanel />
        </TabsContent>
        <TabsContent value="handles">
          <RoleGate
            minRole="super_admin"
            allow={['super_admin']}
            fallback={
              <div className="rounded-xl border border-line bg-surface">
                <EmptyState
                  icon={<Lock className="h-6 w-6" strokeWidth={1.75} />}
                  title="Only super admins manage reserved handles"
                  description="Ask a super admin to reserve or release a handle for you."
                />
              </div>
            }
          >
            <HandlesPanel />
          </RoleGate>
        </TabsContent>
      </Tabs>
    </div>
  );
}
