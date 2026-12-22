import { CheckCircle2, RotateCcw, ShieldAlert, XCircle } from 'lucide-react';
import { useState } from 'react';

import { KeyValueList } from '@/components/data/KeyValueList';
import { Timeline, type TimelineItem } from '@/components/data/Timeline';
import { Button } from '@/components/ui/Button';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDateTime } from '@/features/finance/formatDate';
import type { AdminOrderDetail } from '@/lib/api/endpoints/payments';
import { RoleGate } from '@/lib/roles';
import { formatMoney } from '@/lib/utils/money';

import { RefundDialog } from './RefundDialog';
import { refundedSoFar } from './refundMath';

const REFUNDABLE = new Set(['paid', 'partially_refunded']);

function webhookItems(order: AdminOrderDetail): TimelineItem[] {
  return [...order.webhook_timeline]
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map((event) => {
      const failed = event.status === 'failed' || !event.signature_valid;
      return {
        id: event.id,
        title: (
          <>
            <span className="font-mono text-[13px]">{event.event_type}</span>{' '}
            <span className="text-fg-muted">via {event.provider}</span>
          </>
        ),
        description: [
          `${event.status} after ${event.attempts} ${event.attempts === 1 ? 'attempt' : 'attempts'}`,
          event.signature_valid ? null : 'signature invalid',
          event.last_error,
        ]
          .filter(Boolean)
          .join(' · '),
        at: event.created_at,
        icon: !event.signature_valid ? ShieldAlert : failed ? XCircle : CheckCircle2,
        tone: failed
          ? ('danger' as const)
          : event.processed_at
            ? ('success' as const)
            : ('info' as const),
      };
    });
}

export function OrderDetailBody({ order }: { order: AdminOrderDetail }) {
  const [refunding, setRefunding] = useState(false);
  const remaining = order.total_minor - refundedSoFar(order);
  const canRefund = REFUNDABLE.has(order.status) && remaining > 0;
  const money = (minor: number) => formatMoney(minor, order.currency);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusPill status={order.status} />
        <RoleGate minRole="finance">
          <Button
            variant="danger"
            size="sm"
            disabled={!canRefund}
            onClick={() => setRefunding(true)}
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            Refund
          </Button>
        </RoleGate>
      </div>
      {!canRefund && order.status !== 'paid' ? (
        <p className="text-xs text-fg-muted">
          Only paid or partially refunded orders can be refunded.
        </p>
      ) : null}

      <KeyValueList
        columns={2}
        items={[
          { label: 'Customer', value: `${order.buyer_name} (${order.buyer_email})` },
          { label: 'Created', value: formatDateTime(order.created_at) },
          { label: 'Paid', value: formatDateTime(order.paid_at) },
          { label: 'Gateway', value: <span className="capitalize">{order.gateway}</span> },
          { label: 'Gateway order ID', value: order.gateway_order_id, mono: true },
          { label: 'Invoice', value: order.invoice_number, mono: true },
          { label: 'Coupon', value: order.coupon_code, mono: true },
          { label: 'Refunded so far', value: money(order.total_minor - remaining) },
        ]}
      />

      <section aria-labelledby="order-items">
        <h3 id="order-items" className="mb-2 text-sm font-semibold text-fg">
          Items
        </h3>
        <ul className="divide-y divide-line rounded-xl border border-line">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3 px-3 py-2 text-sm">
              <span className="min-w-0">
                {item.description}
                <span className="block text-xs text-fg-muted">
                  {item.item_type} × {item.quantity}
                </span>
              </span>
              <span className="tabular-nums">{money(item.unit_amount_minor * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 text-sm">
          {[
            ['Subtotal', money(order.subtotal_minor)],
            ['Discount', `−${money(order.discount_minor)}`],
            ['Tax', money(order.tax_minor)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between text-fg-muted">
              <dt>{label}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
          <div className="flex justify-between border-t border-line pt-1 font-semibold text-fg">
            <dt>Total</dt>
            <dd className="tabular-nums">{money(order.total_minor)}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="order-payments">
        <h3 id="order-payments" className="mb-2 text-sm font-semibold text-fg">
          Payments and refunds
        </h3>
        {order.payments.length === 0 && order.refunds.length === 0 ? (
          <p className="text-sm text-fg-muted">No payment attempts recorded.</p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {order.payments.map((payment) => (
              <li
                key={payment.id}
                className="flex items-start justify-between gap-3 px-3 py-2 text-sm"
              >
                <span className="min-w-0">
                  <span className="font-mono text-[13px]">{payment.gateway_payment_id}</span>
                  <span className="block text-xs text-fg-muted">
                    {payment.method ?? 'Payment'} · {formatDateTime(payment.created_at)}
                    {payment.failure_code ? ` · ${payment.failure_code}` : ''}
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <span className="tabular-nums">
                    {formatMoney(payment.amount_minor, payment.currency)}
                  </span>
                  <StatusPill status={payment.status} />
                </span>
              </li>
            ))}
            {order.refunds.map((entry) => (
              <li
                key={entry.id}
                className="flex items-start justify-between gap-3 px-3 py-2 text-sm"
              >
                <span className="min-w-0">
                  Refund{entry.gateway_refund_id ? ` ${entry.gateway_refund_id}` : ''}
                  <span className="block text-xs text-fg-muted">
                    {entry.reason} · {formatDateTime(entry.created_at)}
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <span className="tabular-nums">−{money(entry.amount_minor)}</span>
                  <StatusPill status={entry.status} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="order-webhooks">
        <h3 id="order-webhooks" className="mb-2 text-sm font-semibold text-fg">
          Webhook timeline
        </h3>
        {order.webhook_timeline.length === 0 ? (
          <p className="text-sm text-fg-muted">No gateway events received for this order yet.</p>
        ) : (
          <Timeline label="Gateway webhook events" items={webhookItems(order)} />
        )}
      </section>

      <RefundDialog order={order} open={refunding} onOpenChange={setRefunding} />
    </div>
  );
}
