import { PageHeader } from '@/components/layout/PageHeader';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { CategoriesSection } from '@/features/taxonomy/CategoriesSection';
import { ReservedHandlesSection } from '@/features/taxonomy/ReservedHandlesSection';
import { TagsSection } from '@/features/taxonomy/TagsSection';
import { hasStaffPermission } from '@/lib/auth/permissions';

export function TaxonomyPage() {
  const { data: me } = useAdminMe();
  const canWrite = hasStaffPermission(me, 'taxonomy.write');

  return (
    <div className="space-y-8">
      <PageHeader
        screen="S-41"
        title="Categories & taxonomy"
        description="Manage categories, merge duplicate tags, and reserve handles."
      />
      <CategoriesSection canWrite={canWrite} />
      <TagsSection canWrite={canWrite} />
      <ReservedHandlesSection canWrite={canWrite} />
    </div>
  );
}
