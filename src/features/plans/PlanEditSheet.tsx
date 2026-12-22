import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/Sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import type { AdminPlan } from '@/lib/api/endpoints/plans';

import { PlanDetailsTab } from './PlanDetailsTab';
import { PlanPricesPanel } from './PlanPricesPanel';

export function PlanEditSheet({ plan, onClose }: { plan: AdminPlan | null; onClose: () => void }) {
  return (
    <Sheet open={Boolean(plan)} onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <SheetContent size="lg">
        {plan ? (
          <>
            <SheetHeader>
              <SheetTitle>Edit plan: {plan.name}</SheetTitle>
              <SheetDescription>
                Details and price versions. Feature limits live in the Feature matrix tab.
              </SheetDescription>
            </SheetHeader>
            <SheetBody>
              <Tabs defaultValue="details">
                <TabsList aria-label="Plan sections">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="prices">Prices</TabsTrigger>
                </TabsList>
                <TabsContent value="details" className="pt-4">
                  <PlanDetailsTab plan={plan} />
                </TabsContent>
                <TabsContent value="prices" className="pt-4">
                  <PlanPricesPanel plan={plan} />
                </TabsContent>
              </Tabs>
            </SheetBody>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
