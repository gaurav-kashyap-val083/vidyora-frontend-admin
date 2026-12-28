import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Pencil, Plus, Rows3 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { TextAreaField } from '@/components/layout/FormFields';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { UnderlineTabs } from '@/components/layout/UnderlineTabs';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { adminToast } from '@/components/ui/adminToast';
import { PlanPriceEditor } from '@/features/plans/PlanPriceEditor';
import {
  adminPlansApi,
  type AdminPlan,
  type FeatureCatalogItem,
} from '@/lib/api/endpoints/adminPlans';
import { cn } from '@/lib/utils/cn';
import { formatCurrencyMinor, getErrorMessage } from '@/lib/utils/format';

const FREE_PLAN_KEY = 'free';
const HIDDEN_TRIAL_PLAN_KEY = 'free_90d';

type PlansTab = 'plans' | 'matrix';

function featuresToMap(plan: AdminPlan | undefined): Record<string, boolean | number> {
  if (!plan) return {};
  return Object.fromEntries(
    plan.features.map((row) => [
      row.feature_key,
      typeof row.value === 'string' ? Number(row.value) || 0 : row.value,
    ]),
  ) as Record<string, boolean | number>;
}

function formatIntervalPrices(plan: AdminPlan, interval: 'month' | 'year'): string[] {
  const active = plan.prices.filter((p) => p.interval === interval && p.valid_to == null);
  if (active.length === 0) return ['—'];
  const sorted = [...active].sort((a, b) => {
    if (a.currency === 'INR') return -1;
    if (b.currency === 'INR') return 1;
    return a.currency.localeCompare(b.currency);
  });
  return sorted.map((price) => formatCurrencyMinor(price.amount_minor, price.currency));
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
      <div className="flex items-center justify-between gap-3 rounded-lg border border-line/80 px-3 py-2">
        <span className="text-sm text-fg">{item.description}</span>
        <Switch
          aria-label={item.description}
          checked={Boolean(value)}
          disabled={disabled}
          onCheckedChange={(checked) => onChange(checked)}
        />
      </div>
    );
  }

  return (
    <Input
      label={item.description}
      type="number"
      value={value === undefined ? '' : String(value)}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  );
}

function ToggleRow({
  label,
  description,
  checked,
  disabled,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <div>
        <p className="text-sm font-medium text-fg">{label}</p>
        <p className="text-xs text-fg-muted">{description}</p>
      </div>
      <Switch
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </div>
  );
}

export function PlansPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<PlansTab>('plans');
  const [dense, setDense] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

  const plansQuery = useQuery({
    queryKey: ['admin', 'plans'],
    queryFn: ({ signal }) => adminPlansApi.list(signal),
  });
  const catalogQuery = useQuery({
    queryKey: ['admin', 'plans', 'catalog'],
    queryFn: ({ signal }) => adminPlansApi.listCatalog(signal),
  });

  const sortedPlans = useMemo(
    () => [...(plansQuery.data ?? [])].sort((a, b) => a.position - b.position),
    [plansQuery.data],
  );

  const editingPlan = useMemo(
    () => sortedPlans.find((plan) => plan.id === editingPlanId) ?? null,
    [sortedPlans, editingPlanId],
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
    if (!editingPlan) return;
    setMetaDraft({
      name: editingPlan.name,
      description: editingPlan.description ?? '',
      position: editingPlan.position,
      is_public: editingPlan.is_public,
      is_active: editingPlan.is_active,
      highlight: editingPlan.highlight,
    });
    setFeatureDraft(featuresToMap(editingPlan));
  }, [editingPlan]);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'plans'] });
  };

  const updateMeta = useMutation({
    mutationFn: () =>
      adminPlansApi.update(editingPlan!.id, {
        name: metaDraft.name.trim(),
        description: metaDraft.description.trim() || null,
        position: metaDraft.position,
        is_public: editingPlan!.key === HIDDEN_TRIAL_PLAN_KEY ? false : metaDraft.is_public,
        is_active: editingPlan!.key === FREE_PLAN_KEY ? true : metaDraft.is_active,
        highlight: metaDraft.highlight,
      }),
    onSuccess: () => {
      adminToast.success('Plan details saved');
      invalidate();
    },
    onError: (error) => {
      adminToast.error('Could not save plan', getErrorMessage(error) ?? undefined);
    },
  });

  const updateFeatures = useMutation({
    mutationFn: () => adminPlansApi.updateFeatures(editingPlan!.id, featureDraft),
    onSuccess: () => {
      adminToast.success('Feature limits saved');
      invalidate();
    },
    onError: (error) => {
      adminToast.error('Could not save feature limits', getErrorMessage(error) ?? undefined);
    },
  });

  const [createDraft, setCreateDraft] = useState({
    key: '',
    name: '',
    description: '',
    position: 5,
    is_active: true,
    is_public: true,
    highlight: false,
  });

  const createPlan = useMutation({
    mutationFn: () =>
      adminPlansApi.create({
        key: createDraft.key.trim().toLowerCase(),
        name: createDraft.name.trim(),
        description: createDraft.description.trim() || null,
        position: createDraft.position,
        is_public: createDraft.is_public,
        is_active: createDraft.is_active,
        highlight: createDraft.highlight,
      }),
    onSuccess: () => {
      setCreateOpen(false);
      setCreateDraft((prev) => ({
        key: '',
        name: '',
        description: '',
        position: prev.position + 1,
        is_active: true,
        is_public: true,
        highlight: false,
      }));
      adminToast.success('Plan created');
      invalidate();
    },
    onError: (error) => {
      adminToast.error('Could not create plan', getErrorMessage(error) ?? undefined);
    },
  });

  const errorMessage = getErrorMessage(plansQuery.error);
  const catalog = catalogQuery.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Plans & pricing"
        title="Plans & pricing"
        description="Creator plans, price versions and feature limits."
        aside={
          <Button
            onClick={() => {
              createPlan.reset();
              setCreateOpen(true);
            }}
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>New plan</span>
          </Button>
        }
      />

      <UnderlineTabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'plans', label: 'Plans' },
          { id: 'matrix', label: 'Feature matrix' },
        ]}
      />

      {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}
      {plansQuery.isPending ? <p className="text-sm text-fg-muted">Loading plans...</p> : null}

      {tab === 'plans' && !plansQuery.isPending ? (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              aria-pressed={dense}
              onClick={() => setDense((prev) => !prev)}
              className={cn(dense && 'border-primary/40 bg-primary-soft text-primary')}
            >
              <Rows3 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Dense</span>
            </Button>
          </div>

          <Table dense={dense}>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Monthly</TableHead>
                <TableHead>Yearly</TableHead>
                <TableHead>Features</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-24 text-right">
                  <span className="sr-only">Edit</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedPlans.length === 0 ? (
                <TableEmpty colSpan={6} title="No plans configured yet" />
              ) : null}
              {sortedPlans.map((plan) => {
                const monthly = formatIntervalPrices(plan, 'month');
                const yearly = formatIntervalPrices(plan, 'year');
                return (
                  <TableRow key={plan.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-fg">{plan.name}</span>
                        {plan.highlight ? <Badge variant="neutral">Highlighted</Badge> : null}
                        {!plan.is_public ? <Badge variant="neutral">Hidden</Badge> : null}
                      </div>
                      <div className="font-mono text-xs text-fg-muted">{plan.key}</div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5 text-xs text-fg">
                        {monthly.map((line) => (
                          <div key={line}>{line}</div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5 text-xs text-fg">
                        {yearly.map((line) => (
                          <div key={line}>{line}</div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-fg-muted">
                      {plan.features.length} configured
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={plan.is_active ? 'active' : 'inactive'} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          updateMeta.reset();
                          updateFeatures.reset();
                          setEditingPlanId(plan.id);
                        }}
                      >
                        <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : null}

      {tab === 'matrix' && !plansQuery.isPending ? (
        <Table dense={dense}>
          <TableHeader>
            <TableRow>
              <TableHead>Feature</TableHead>
              {sortedPlans.map((plan) => (
                <TableHead key={plan.id}>{plan.name}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {catalog.length === 0 ? (
              <TableEmpty
                colSpan={Math.max(2, sortedPlans.length + 1)}
                title="No feature catalog"
              />
            ) : null}
            {catalog.map((item) => (
              <TableRow key={item.key}>
                <TableCell>
                  <div className="font-medium text-fg">{item.description}</div>
                  <div className="font-mono text-xs text-fg-muted">{item.key}</div>
                </TableCell>
                {sortedPlans.map((plan) => {
                  const val = featuresToMap(plan)[item.key];
                  return (
                    <TableCell key={plan.id} className="text-sm text-fg">
                      {item.value_type === 'bool' ? (
                        val ? (
                          <Check className="h-4 w-4 text-success-600" aria-label="Enabled" />
                        ) : (
                          <span className="text-fg-muted">—</span>
                        )
                      ) : val !== undefined ? (
                        Number(val).toLocaleString('en-IN')
                      ) : (
                        <span className="text-fg-muted">—</span>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : null}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New plan</DialogTitle>
            <DialogDescription>
              Create the plan first, then add its prices and feature limits.
            </DialogDescription>
          </DialogHeader>

          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              createPlan.mutate();
            }}
          >
            {createPlan.error ? (
              <Alert variant="error">{getErrorMessage(createPlan.error)}</Alert>
            ) : null}

            <Input
              label="Plan key"
              hint="Used in code and APIs, e.g. pro."
              required
              value={createDraft.key}
              onChange={(event) => setCreateDraft((prev) => ({ ...prev, key: event.target.value }))}
            />
            <Input
              label="Name"
              required
              value={createDraft.name}
              onChange={(event) =>
                setCreateDraft((prev) => ({ ...prev, name: event.target.value }))
              }
            />
            <TextAreaField
              label="Description"
              rows={3}
              value={createDraft.description}
              onChange={(event) =>
                setCreateDraft((prev) => ({ ...prev, description: event.target.value }))
              }
            />
            <p className="-mt-2 text-xs text-fg-muted">Shown to creators on the pricing page.</p>

            <Input
              label="Display position"
              hint="Lower numbers appear first."
              type="number"
              value={String(createDraft.position)}
              onChange={(event) =>
                setCreateDraft((prev) => ({ ...prev, position: Number(event.target.value) }))
              }
            />

            <div className="space-y-2 border-t border-line pt-3">
              <ToggleRow
                label="Active"
                description="Deactivated plans are hidden from new buyers. Current subscribers keep them."
                checked={createDraft.is_active}
                onCheckedChange={(checked) =>
                  setCreateDraft((prev) => ({ ...prev, is_active: checked }))
                }
              />
              <ToggleRow
                label="Public"
                description="Listed on the public pricing page."
                checked={createDraft.is_public}
                onCheckedChange={(checked) =>
                  setCreateDraft((prev) => ({ ...prev, is_public: checked }))
                }
              />
              <ToggleRow
                label="Highlight"
                description="Marks this plan as the recommended one."
                checked={createDraft.highlight}
                onCheckedChange={(checked) =>
                  setCreateDraft((prev) => ({ ...prev, highlight: checked }))
                }
              />
            </div>

            <DialogFooter>
              <Button variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                loading={createPlan.isPending}
                disabled={!createDraft.key.trim() || !createDraft.name.trim()}
              >
                Create plan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editingPlan !== null}
        onOpenChange={(next) => (!next ? setEditingPlanId(null) : undefined)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingPlan?.name ?? 'Edit plan'}</DialogTitle>
            <DialogDescription>
              Key: <span className="font-mono">{editingPlan?.key}</span>
            </DialogDescription>
          </DialogHeader>

          {editingPlan ? (
            <div className="mt-4 space-y-6">
              {updateMeta.error ? (
                <Alert variant="error">{getErrorMessage(updateMeta.error)}</Alert>
              ) : null}

              <div className="space-y-3">
                <Input
                  label="Display name"
                  value={metaDraft.name}
                  onChange={(event) =>
                    setMetaDraft((prev) => ({ ...prev, name: event.target.value }))
                  }
                />
                <TextAreaField
                  label="Description"
                  rows={2}
                  value={metaDraft.description}
                  onChange={(event) =>
                    setMetaDraft((prev) => ({ ...prev, description: event.target.value }))
                  }
                />
                <Input
                  label="Display position"
                  type="number"
                  value={String(metaDraft.position)}
                  onChange={(event) =>
                    setMetaDraft((prev) => ({ ...prev, position: Number(event.target.value) }))
                  }
                />

                <div className="space-y-2 border-t border-line pt-3">
                  <ToggleRow
                    label="Active"
                    description={
                      editingPlan.key === FREE_PLAN_KEY
                        ? 'The Free plan stays active for new channels.'
                        : 'Available for new plan assignments.'
                    }
                    checked={editingPlan.key === FREE_PLAN_KEY ? true : metaDraft.is_active}
                    disabled={editingPlan.key === FREE_PLAN_KEY}
                    onCheckedChange={(checked) =>
                      setMetaDraft((prev) => ({ ...prev, is_active: checked }))
                    }
                  />
                  <ToggleRow
                    label="Public"
                    description={
                      editingPlan.key === HIDDEN_TRIAL_PLAN_KEY
                        ? 'Hidden trial plans always remain non-public.'
                        : 'Listed on the public pricing page.'
                    }
                    checked={
                      editingPlan.key === HIDDEN_TRIAL_PLAN_KEY ? false : metaDraft.is_public
                    }
                    disabled={editingPlan.key === HIDDEN_TRIAL_PLAN_KEY}
                    onCheckedChange={(checked) =>
                      setMetaDraft((prev) => ({ ...prev, is_public: checked }))
                    }
                  />
                  <ToggleRow
                    label="Highlight"
                    description="Marks this plan as recommended."
                    checked={metaDraft.highlight}
                    onCheckedChange={(checked) =>
                      setMetaDraft((prev) => ({ ...prev, highlight: checked }))
                    }
                  />
                </div>

                <Button
                  type="button"
                  loading={updateMeta.isPending}
                  onClick={() => updateMeta.mutate()}
                >
                  Save plan details
                </Button>
              </div>

              <PlanPriceEditor plan={editingPlan} />

              <div className="space-y-3 border-t border-line pt-4">
                <h3 className="text-sm font-semibold text-fg">Feature limits</h3>
                {updateFeatures.error ? (
                  <Alert variant="error">{getErrorMessage(updateFeatures.error)}</Alert>
                ) : null}
                <div className="grid max-h-[300px] gap-3 overflow-y-auto pr-1">
                  {catalog.map((item) => (
                    <FeatureField
                      key={item.key}
                      item={item}
                      value={featureDraft[item.key]}
                      disabled={updateFeatures.isPending}
                      onChange={(next) =>
                        setFeatureDraft((prev) => ({ ...prev, [item.key]: next }))
                      }
                    />
                  ))}
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  loading={updateFeatures.isPending}
                  disabled={catalog.length === 0}
                  onClick={() => updateFeatures.mutate()}
                >
                  Save feature limits
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
