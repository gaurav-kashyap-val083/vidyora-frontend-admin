import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/data/DataTable';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusPill } from '@/components/ui/StatusPill';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { describeApiError } from '@/features/finance/apiError';
import { useAdminPlans, type AdminPlan } from '@/lib/api/endpoints/plans';

import { PlanCreateDialog } from './PlanCreateDialog';
import { PlanEditSheet } from './PlanEditSheet';
import { PlanFeatureMatrix } from './PlanFeatureMatrix';
import { PlanSubscriberCount } from './PlanSubscriberCount';
import { PriceLines } from './PriceLines';

/** S-38 Plans management. Route /plans, finance and super admin. */
export function PlansPage() {
  const plans = useAdminPlans();
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const rows = useMemo(
    () => [...(plans.data ?? [])].sort((a, b) => a.position - b.position),
    [plans.data],
  );
  const editing = rows.find((plan) => plan.id === editingId) ?? null;
  const nextPosition = Math.min(
    100,
    rows.reduce((max, plan) => Math.max(max, plan.position), 0) + 1,
  );

  const columns = useMemo<ColumnDef<AdminPlan>[]>(
    () => [
      {
        id: 'plan',
        header: 'Plan',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-1.5 font-medium text-fg">
              {row.original.name}
              {row.original.highlight ? <Badge variant="accent">Highlighted</Badge> : null}
              {!row.original.is_public ? <Badge variant="neutral">Hidden</Badge> : null}
            </p>
            <p className="font-mono text-[13px] text-fg-muted">{row.original.key}</p>
          </div>
        ),
      },
      {
        id: 'monthly',
        header: 'Monthly',
        cell: ({ row }) => <PriceLines plan={row.original} interval="month" />,
      },
      {
        id: 'yearly',
        header: 'Yearly',
        cell: ({ row }) => <PriceLines plan={row.original} interval="year" />,
      },
      {
        id: 'subscribers',
        header: 'Subscribers',
        cell: ({ row }) => <PlanSubscriberCount planId={row.original.id} />,
      },
      {
        id: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusPill status={row.original.is_active ? 'active' : 'inactive'} />,
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="secondary"
            aria-label={`Edit plan ${row.original.name}`}
            onClick={(event) => {
              event.stopPropagation();
              setEditingId(row.original.id);
            }}
          >
            <Pencil aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            Edit
          </Button>
        ),
      },
    ],
    [],
  );

  const failure = plans.isError ? describeApiError(plans.error) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plans & pricing"
        description="Creator plans, price versions and feature limits."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            New plan
          </Button>
        }
      />

      <Tabs defaultValue="plans">
        <TabsList aria-label="Plans views">
          <TabsTrigger value="plans">Plans</TabsTrigger>
          <TabsTrigger value="matrix">Feature matrix</TabsTrigger>
        </TabsList>
        <TabsContent value="plans" className="pt-4">
          <DataTable
            caption="Creator plans"
            data={rows}
            columns={columns}
            getRowId={(plan) => plan.id}
            isLoading={plans.isLoading}
            error={
              failure
                ? {
                    title: 'Couldn’t load plans',
                    description: failure.message,
                    onRetry: () => void plans.refetch(),
                    requestId: failure.requestId,
                  }
                : null
            }
            enableColumnVisibility={false}
            onRowActivate={(plan) => setEditingId(plan.id)}
            emptyState={
              <EmptyState
                headingLevel="h3"
                title="No plans yet"
                description="Create the first creator plan to start taking subscriptions."
                action={{ label: 'New plan', onClick: () => setCreating(true) }}
              />
            }
          />
        </TabsContent>
        <TabsContent value="matrix" className="pt-4">
          {plans.isLoading ? null : <PlanFeatureMatrix plans={rows} />}
        </TabsContent>
      </Tabs>

      <PlanCreateDialog open={creating} onOpenChange={setCreating} nextPosition={nextPosition} />
      <PlanEditSheet plan={editing} onClose={() => setEditingId(null)} />
    </div>
  );
}
