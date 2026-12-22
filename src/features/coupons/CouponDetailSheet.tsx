import { Pencil } from 'lucide-react';
import { useState } from 'react';

import { KeyValueList } from '@/components/data/KeyValueList';
import { Button } from '@/components/ui/Button';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/Sheet';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDate, formatDateTime } from '@/features/finance/formatDate';
import type { Coupon } from '@/lib/api/endpoints/coupons';
import { useAdminPlans } from '@/lib/api/endpoints/plans';

import { CouponEditDialog } from './CouponEditDialog';
import { CouponRedemptions } from './CouponRedemptions';
import {
  couponState,
  describeAppliesTo,
  describeDiscount,
  describeDuration,
} from './couponDisplay';

export function CouponDetailSheet({
  coupon,
  onClose,
  onChanged,
}: {
  coupon: Coupon | null;
  onClose: () => void;
  onChanged: (coupon: Coupon) => void;
}) {
  const plans = useAdminPlans();
  const [editing, setEditing] = useState(false);
  const planNames = new Map((plans.data ?? []).map((plan) => [plan.id, plan.name]));

  return (
    <Sheet open={Boolean(coupon)} onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <SheetContent size="lg">
        {coupon ? (
          <>
            <SheetHeader>
              <SheetTitle>
                <span className="font-mono">{coupon.code}</span>
              </SheetTitle>
              <SheetDescription>{describeDiscount(coupon)}</SheetDescription>
            </SheetHeader>
            <SheetBody className="space-y-6">
              <div className="flex items-center justify-between gap-3">
                <StatusPill
                  status={couponState(coupon)}
                  label={
                    {
                      active: 'Active',
                      inactive: 'Inactive',
                      expired: 'Expired',
                      scheduled: 'Scheduled',
                      used_up: 'Fully redeemed',
                    }[couponState(coupon)]
                  }
                />
                <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
                  <Pencil aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                  Edit
                </Button>
              </div>
              <KeyValueList
                columns={2}
                items={[
                  { label: 'Applies to', value: describeAppliesTo(coupon, planNames) },
                  { label: 'Duration (subscriptions)', value: describeDuration(coupon) },
                  {
                    label: 'Redeemed',
                    value: `${coupon.redemption_count}${coupon.max_redemptions ? ` of ${coupon.max_redemptions}` : ''}`,
                  },
                  { label: 'Per-user limit', value: String(coupon.per_user_limit) },
                  {
                    label: 'First purchase only',
                    value: coupon.first_purchase_only ? 'Yes' : 'No',
                  },
                  { label: 'Valid from', value: formatDateTime(coupon.valid_from) },
                  {
                    label: 'Valid until',
                    value: coupon.valid_to ? formatDateTime(coupon.valid_to) : 'No end date',
                  },
                  { label: 'Created', value: formatDate(coupon.created_at) },
                ]}
              />
              <section aria-labelledby="coupon-redemptions">
                <h3 id="coupon-redemptions" className="mb-2 text-sm font-semibold text-fg">
                  Redemptions
                </h3>
                <CouponRedemptions coupon={coupon} />
              </section>
            </SheetBody>
            {editing ? (
              <CouponEditDialog
                coupon={coupon}
                onClose={() => setEditing(false)}
                onSaved={onChanged}
              />
            ) : null}
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
