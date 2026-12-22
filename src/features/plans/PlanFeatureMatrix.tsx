import { useMemo, useState } from 'react';

import { ApiErrorState } from '@/components/data/ApiErrorState';
import { Alert } from '@/components/ui/Alert';
import { adminToast } from '@/components/ui/adminToast';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { describeApiError } from '@/features/finance/apiError';
import { usePutPlanFeatures, useAdminFeatures, type AdminPlan } from '@/lib/api/endpoints/plans';

import { FeatureCell } from './FeatureCell';
import {
  buildFeatureCatalog,
  diffFeatures,
  toDraft,
  unitHint,
  type FeatureDraft,
} from './featureCatalog';

type Edits = Record<string, Record<string, FeatureDraft>>;

/** Plans as columns, catalogue features as rows. Each column saves with its own PUT. */
export function PlanFeatureMatrix({ plans }: { plans: AdminPlan[] }) {
  const features = useAdminFeatures();
  const catalog = useMemo(() => buildFeatureCatalog(features.data ?? []), [features.data]);
  const ordered = useMemo(() => [...plans].sort((a, b) => a.position - b.position), [plans]);
  const [edits, setEdits] = useState<Edits>({});
  const [errorByPlan, setErrorByPlan] = useState<Record<string, string>>({});
  const [savingPlanId, setSavingPlanId] = useState<string | null>(null);
  const putFeatures = usePutPlanFeatures();

  if (features.isPending) {
    return <Skeleton aria-label="Loading features" className="h-64 w-full" />;
  }
  if (features.error) {
    return (
      <ApiErrorState
        error={features.error}
        title="Couldn’t load the feature list"
        onRetry={() => void features.refetch()}
        retrying={features.isFetching}
      />
    );
  }
  if (plans.length === 0 || catalog.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-surface">
        <EmptyState
          headingLevel="h3"
          title="No feature limits to edit yet"
          description="Create a plan first. Its feature limits appear here."
        />
      </div>
    );
  }

  const setCell = (planId: string, key: string, value: FeatureDraft) =>
    setEdits((current) => ({ ...current, [planId]: { ...current[planId], [key]: value } }));

  const discard = (planId: string) =>
    setEdits((current) =>
      Object.fromEntries(Object.entries(current).filter(([id]) => id !== planId)),
    );

  const save = (plan: AdminPlan, changes: Record<string, boolean | number>) => {
    setErrorByPlan((current) => ({ ...current, [plan.id]: '' }));
    setSavingPlanId(plan.id);
    putFeatures.mutate(
      { planId: plan.id, features: changes },
      {
        onSuccess: () => {
          discard(plan.id);
          adminToast.success(`${plan.name} features saved`);
        },
        onError: (error) =>
          setErrorByPlan((current) => ({ ...current, [plan.id]: describeApiError(error).message })),
        onSettled: () => setSavingPlanId(null),
      },
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-fg-muted">
        Storage and file sizes are in GB. Use -1 for “unlimited” where a limit allows it. Changes
        apply to current subscribers straight away.
      </p>
      <div className="overflow-auto rounded-xl border border-line bg-surface">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Plan feature matrix</caption>
          <thead className="bg-surface-2">
            <tr className="border-b border-line">
              <th
                scope="col"
                className="sticky left-0 h-10 bg-surface-2 px-3 text-xs font-semibold uppercase tracking-wider text-fg-muted"
              >
                Feature
              </th>
              {ordered.map((plan) => (
                <th
                  key={plan.id}
                  scope="col"
                  className="h-10 min-w-36 px-3 text-xs font-semibold uppercase tracking-wider text-fg-muted"
                >
                  {plan.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {catalog.map((def) => (
              <tr key={def.key} className="border-b border-line">
                <th
                  scope="row"
                  className="sticky left-0 bg-surface px-3 py-2 text-sm font-medium text-fg"
                >
                  {def.label}
                  <span className="block font-mono text-[13px] font-normal text-fg-muted">
                    {def.key}
                  </span>
                  {unitHint(def) ? (
                    <span className="block text-xs font-normal text-fg-muted">{unitHint(def)}</span>
                  ) : null}
                </th>
                {ordered.map((plan) => {
                  const edited = edits[plan.id]?.[def.key];
                  const { errors } = diffFeatures(plan, catalog, edits[plan.id]);
                  return (
                    <td key={plan.id} className="px-3 py-2 align-top">
                      <FeatureCell
                        def={def}
                        planName={plan.name}
                        value={edited ?? toDraft(def, plan.features[def.key])}
                        error={errors[def.key]}
                        onChange={(value) => setCell(plan.id, def.key, value)}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" className="sticky left-0 bg-surface px-3 py-3 text-xs text-fg-muted">
                Save changes
              </th>
              {ordered.map((plan) => {
                const { changes, errors } = diffFeatures(plan, catalog, edits[plan.id]);
                const count = Object.keys(changes).length;
                const blocked = Object.keys(errors).length > 0;
                return (
                  <td key={plan.id} className="space-y-2 px-3 py-3 align-top">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        disabled={count === 0 || blocked}
                        loading={savingPlanId === plan.id}
                        onClick={() => save(plan, changes)}
                      >
                        Save{count > 0 ? ` (${count})` : ''}
                      </Button>
                      {edits[plan.id] ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={savingPlanId === plan.id}
                          onClick={() => discard(plan.id)}
                        >
                          Discard
                        </Button>
                      ) : null}
                    </div>
                    {errorByPlan[plan.id] ? (
                      <Alert variant="error">{errorByPlan[plan.id]}</Alert>
                    ) : null}
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
