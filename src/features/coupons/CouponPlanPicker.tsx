import { Checkbox } from '@/components/ui/Checkbox';
import type { AdminPlan } from '@/lib/api/endpoints/plans';

export function CouponPlanPicker({
  plans,
  value,
  onChange,
  hint = 'Leave all unticked to apply to every plan.',
}: {
  plans: AdminPlan[];
  value: string[];
  onChange: (value: string[]) => void;
  hint?: string;
}) {
  const toggle = (id: string, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((existing) => existing !== id));
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-medium text-fg">Limit to these plans</legend>
      <p className="text-xs text-fg-muted">{hint}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {plans.map((plan) => (
          <Checkbox
            key={plan.id}
            label={plan.name}
            checked={value.includes(plan.id)}
            onChange={(event) => toggle(plan.id, event.target.checked)}
          />
        ))}
      </div>
    </fieldset>
  );
}
