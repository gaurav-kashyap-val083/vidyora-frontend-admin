import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { ApiClientError } from '@/lib/api/client';
import {
  adminPlansApi,
  type AdminPlan,
  type FeatureCatalogItem,
} from '@/lib/api/endpoints/adminPlans';

const FREE_PLAN_KEY = 'free';

function featuresToMap(plan: AdminPlan | undefined): Record<string, boolean | number> {
  if (!plan) return {};
  return Object.fromEntries(
    plan.features.map((row) => [
      row.feature_key,
      typeof row.value === 'string' ? Number(row.value) || 0 : row.value,
    ]),
  ) as Record<string, boolean | number>;
}

function formatPrice(plan: AdminPlan): string {
  const monthInr = plan.prices.find(
    (p) => p.interval === 'month' && p.currency === 'INR' && p.valid_to == null,
  );
  if (!monthInr) return '—';
  if (monthInr.amount_minor === 0) return 'Free';
  return `₹${(monthInr.amount_minor / 100).toFixed(0)}/mo`;
}

function FeatureField({
  item,
  value,
  disabled,
  onChange,
}: {
  item: FeatureCatalogItem;
  value: boolean | number | undefined;
  disabled: boolean;
  onChange: (next: boolean | number) => void;
}) {
  if (item.value_type === 'bool') {
    return (
      <label className="flex items-center gap-2 text-sm text-fg">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-line"
          checked={Boolean(value)}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>{item.description}</span>
      </label>
    );
  }

  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-fg-muted">{item.description}</span>
      <Input
        label={item.key}
        hideLabel
        type="number"
        value={value === undefined ? '' : String(value)}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function PlansPage() {
  const queryClient = useQueryClient();
  const plansQuery = useQuery({
    queryKey: ['admin', 'plans'],
    queryFn: ({ signal }) => adminPlansApi.list(signal),
  });
  const catalogQuery = useQuery({
    queryKey: ['admin', 'plans', 'catalog'],
    queryFn: ({ signal }) => adminPlansApi.listCatalog(signal),
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedPlan = useMemo(
    () => plansQuery.data?.find((plan) => plan.id === selectedId) ?? plansQuery.data?.[0],
    [plansQuery.data, selectedId],
  );

  const [metaDraft, setMetaDraft] = useState({
    name: '',
    description: '',
    position: 1,
    is_public: true,
    is_active: true,
    highlight: false,
  });
  const [featureDraft, setFeatureDraft] = useState<Record<string, boolean | number>>({});

  useEffect(() => {
    if (!selectedPlan) return;
    setSelectedId(selectedPlan.id);
    setMetaDraft({
      name: selectedPlan.name,
      description: selectedPlan.description ?? '',
      position: selectedPlan.position,
      is_public: selectedPlan.is_public,
      is_active: selectedPlan.is_active,
      highlight: selectedPlan.highlight,
    });
    setFeatureDraft(featuresToMap(selectedPlan));
  }, [selectedPlan]);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'plans'] });
  };

  const updateMeta = useMutation({
    mutationFn: () =>
      adminPlansApi.update(selectedPlan!.id, {
        name: metaDraft.name.trim(),
        description: metaDraft.description.trim() || null,
        position: metaDraft.position,
        is_public: metaDraft.is_public,
        is_active: selectedPlan!.key === FREE_PLAN_KEY ? true : metaDraft.is_active,
        highlight: metaDraft.highlight,
      }),
    onSuccess: invalidate,
  });

  const updateFeatures = useMutation({
    mutationFn: () => adminPlansApi.updateFeatures(selectedPlan!.id, featureDraft),
    onSuccess: invalidate,
  });

  const [createDraft, setCreateDraft] = useState({
    key: '',
    name: '',
    position: 10,
  });
  const createPlan = useMutation({
    mutationFn: () =>
      adminPlansApi.create({
        key: createDraft.key.trim().toLowerCase(),
        name: createDraft.name.trim(),
        position: createDraft.position,
        is_public: false,
        is_active: false,
      }),
    onSuccess: (plan) => {
      setCreateDraft({ key: '', name: '', position: createDraft.position + 1 });
      setSelectedId(plan.id);
      invalidate();
    },
  });

  const errorMessage =
    plansQuery.error instanceof ApiClientError
      ? plansQuery.error.message
      : plansQuery.error instanceof Error
        ? plansQuery.error.message
        : null;

  const catalog = catalogQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fg-muted">S-38</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-fg">Plans & limits</h1>
        <p className="mt-2 max-w-3xl text-sm text-fg-muted">
          Manage creator subscription plans and feature limits. The Free plan stays active and is
          required for new channels.
        </p>
      </div>

      {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}

      {plansQuery.isPending ? (
        <p className="text-sm text-fg-muted">Loading plans...</p>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
          <div className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-sm font-semibold text-fg">Catalogue</h2>
              <div className="flex flex-wrap gap-2">
                <Input
                  label="Plan key"
                  hideLabel
                  placeholder="plan_key"
                  value={createDraft.key}
                  onChange={(event) =>
                    setCreateDraft((prev) => ({ ...prev, key: event.target.value }))
                  }
                  containerClassName="w-36"
                />
                <Input
                  label="Display name"
                  hideLabel
                  placeholder="Display name"
                  value={createDraft.name}
                  onChange={(event) =>
                    setCreateDraft((prev) => ({ ...prev, name: event.target.value }))
                  }
                  containerClassName="w-40"
                />
                <Button
                  type="button"
                  size="sm"
                  disabled={createPlan.isPending || !createDraft.key || !createDraft.name}
                  onClick={() => createPlan.mutate()}
                >
                  Add plan
                </Button>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plan</TableHead>
                  <TableHead>Price (INR)</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(plansQuery.data ?? []).map((plan) => (
                  <TableRow
                    key={plan.id}
                    data-state={selectedPlan?.id === plan.id ? 'selected' : undefined}
                    className="cursor-pointer"
                    onClick={() => setSelectedId(plan.id)}
                  >
                    <TableCell>
                      <div className="font-medium text-fg">{plan.name}</div>
                      <div className="text-xs text-fg-muted">{plan.key}</div>
                    </TableCell>
                    <TableCell>{formatPrice(plan)}</TableCell>
                    <TableCell className="space-x-2">
                      {plan.is_active ? (
                        <Badge variant="success">Active</Badge>
                      ) : (
                        <Badge variant="neutral">Inactive</Badge>
                      )}
                      {plan.is_public ? <Badge variant="primary">Public</Badge> : null}
                      {plan.highlight ? <Badge variant="warning">Highlight</Badge> : null}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {selectedPlan ? (
            <div className="space-y-6 rounded-xl border border-line bg-surface p-5 shadow-xs">
              <div>
                <h2 className="font-display text-lg font-semibold text-fg">{selectedPlan.name}</h2>
                <p className="text-xs text-fg-muted">Key: {selectedPlan.key}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Display name"
                  containerClassName="sm:col-span-2"
                  value={metaDraft.name}
                  onChange={(event) =>
                    setMetaDraft((prev) => ({ ...prev, name: event.target.value }))
                  }
                />
                <Input
                  label="Description"
                  containerClassName="sm:col-span-2"
                  value={metaDraft.description}
                  onChange={(event) =>
                    setMetaDraft((prev) => ({ ...prev, description: event.target.value }))
                  }
                />
                <Input
                  label="Sort position"
                  type="number"
                  value={String(metaDraft.position)}
                  onChange={(event) =>
                    setMetaDraft((prev) => ({ ...prev, position: Number(event.target.value) }))
                  }
                />
                <div className="flex flex-wrap items-end gap-4 sm:col-span-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={metaDraft.is_public}
                      onChange={(event) =>
                        setMetaDraft((prev) => ({ ...prev, is_public: event.target.checked }))
                      }
                    />
                    Public listing
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={metaDraft.highlight}
                      onChange={(event) =>
                        setMetaDraft((prev) => ({ ...prev, highlight: event.target.checked }))
                      }
                    />
                    Highlight card
                  </label>
                  {selectedPlan.key !== FREE_PLAN_KEY ? (
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={metaDraft.is_active}
                        onChange={(event) =>
                          setMetaDraft((prev) => ({ ...prev, is_active: event.target.checked }))
                        }
                      />
                      Active
                    </label>
                  ) : (
                    <Badge variant="primary">Free plan always active</Badge>
                  )}
                </div>
              </div>

              <Button
                type="button"
                disabled={updateMeta.isPending}
                onClick={() => updateMeta.mutate()}
              >
                {updateMeta.isPending ? 'Saving...' : 'Save plan details'}
              </Button>

              <div className="space-y-3 border-t border-line pt-4">
                <h3 className="text-sm font-semibold text-fg">Feature limits</h3>
                <div className="grid max-h-[420px] gap-3 overflow-y-auto pr-1">
                  {catalog.map((item) => (
                    <FeatureField
                      key={item.key}
                      item={item}
                      value={featureDraft[item.key]}
                      disabled={updateFeatures.isPending}
                      onChange={(next) =>
                        setFeatureDraft((prev) => ({
                          ...prev,
                          [item.key]: next,
                        }))
                      }
                    />
                  ))}
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={updateFeatures.isPending || catalog.length === 0}
                  onClick={() => updateFeatures.mutate()}
                >
                  {updateFeatures.isPending ? 'Saving limits...' : 'Save feature limits'}
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
