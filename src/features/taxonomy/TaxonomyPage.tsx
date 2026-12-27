import { Plus } from 'lucide-react';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/PageHeader';
import { UnderlineTabs } from '@/components/layout/UnderlineTabs';
import { Button } from '@/components/ui/Button';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { CategoriesSection } from '@/features/taxonomy/CategoriesSection';
import { ReservedHandlesSection } from '@/features/taxonomy/ReservedHandlesSection';
import { TagsSection } from '@/features/taxonomy/TagsSection';
import { hasStaffPermission } from '@/lib/auth/permissions';

type TaxonomyTab = 'categories' | 'tags' | 'handles';

export function TaxonomyPage() {
  const { data: me } = useAdminMe();
  const canWrite = hasStaffPermission(me, 'taxonomy.write');
  const [tab, setTab] = useState<TaxonomyTab>('categories');
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="space-y-5">
      <PageHeader
        screen="S-41"
        title="Taxonomy"
        description="Manage categories, merge duplicate tags, and reserve handles."
        aside={
          tab === 'categories' && canWrite ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus aria-hidden="true" className="h-4 w-4" />
              <span>Add category</span>
            </Button>
          ) : null
        }
      />

      <UnderlineTabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'categories', label: 'Categories' },
          { id: 'tags', label: 'Tags' },
          { id: 'handles', label: 'Reserved handles' },
        ]}
      />

      {tab === 'categories' ? (
        <CategoriesSection
          canWrite={canWrite}
          createOpen={createOpen}
          onCloseCreate={() => setCreateOpen(false)}
        />
      ) : null}

      {tab === 'tags' ? <TagsSection canWrite={canWrite} /> : null}
      {tab === 'handles' ? <ReservedHandlesSection canWrite={canWrite} /> : null}
    </div>
  );
}
