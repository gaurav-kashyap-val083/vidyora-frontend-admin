import { ErrorState } from '@/components/ui/ErrorState';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/Sheet';
import { Skeleton } from '@/components/ui/Skeleton';
import { describeApiError } from '@/features/finance/apiError';
import { useAdminOrder } from '@/lib/api/endpoints/payments';

import { OrderDetailBody } from './OrderDetailBody';

export function OrderDetailSheet({
  orderId,
  onClose,
}: {
  orderId: string | null;
  onClose: () => void;
}) {
  const order = useAdminOrder(orderId);
  const failure = order.isError ? describeApiError(order.error) : null;

  return (
    <Sheet open={Boolean(orderId)} onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <SheetContent size="lg">
        <SheetHeader>
          <SheetTitle>{order.data ? `Order ${order.data.number}` : 'Order'}</SheetTitle>
          <SheetDescription>Items, payments, refunds and gateway events.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          {order.isLoading ? (
            <div aria-busy="true" className="space-y-4">
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : failure ? (
            <ErrorState
              title="Couldn’t load this order"
              description={failure.message}
              requestId={failure.requestId}
              onRetry={() => void order.refetch()}
            />
          ) : order.data ? (
            <OrderDetailBody order={order.data} />
          ) : null}
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}
