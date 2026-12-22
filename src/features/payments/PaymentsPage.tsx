import { PageHeader } from '@/components/layout/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';

import { InvoicesTab } from './InvoicesTab';
import { OrdersTab } from './OrdersTab';
import { PaymentsKpis } from './PaymentsKpis';
import { PayoutsTab } from './PayoutsTab';
import { RefundsTab } from './RefundsTab';
import { SubscriptionsTab } from './SubscriptionsTab';

/** S-39 Payments & subscriptions. Route /payments, finance and super admin. */
export function PaymentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments & refunds"
        description="Monitor money movement, handle refunds and keep subscriptions healthy."
      />
      <PaymentsKpis />
      <Tabs defaultValue="orders">
        <TabsList aria-label="Payments sections">
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="refunds">Refunds</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
        </TabsList>
        <TabsContent value="orders" className="pt-4">
          <OrdersTab />
        </TabsContent>
        <TabsContent value="refunds" className="pt-4">
          <RefundsTab />
        </TabsContent>
        <TabsContent value="invoices" className="pt-4">
          <InvoicesTab />
        </TabsContent>
        <TabsContent value="subscriptions" className="pt-4">
          <SubscriptionsTab />
        </TabsContent>
        <TabsContent value="payouts" className="pt-4">
          <PayoutsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
