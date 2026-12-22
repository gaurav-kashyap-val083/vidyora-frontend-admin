import { Construction } from 'lucide-react';

import { EmptyState } from '@/components/ui/EmptyState';

import { PageHeader } from './PageHeader';

export interface ComingSoonPageProps {
  title: string;
  description?: string;
  screen?: string;
}

/** Placeholder for destinations whose page has not been built yet. Replace in router.tsx. */
export function ComingSoonPage({ title, description, screen }: ComingSoonPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <div className="rounded-xl border border-dashed border-line bg-surface">
        <EmptyState
          icon={<Construction className="h-6 w-6" strokeWidth={1.75} />}
          title="This area is on its way"
          description={`${title}${screen ? ` (${screen})` : ''} is not available yet. Use the navigation to keep working elsewhere.`}
        />
      </div>
    </div>
  );
}
