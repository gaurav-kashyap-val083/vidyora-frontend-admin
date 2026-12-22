import { differenceInCalendarDays } from 'date-fns';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { isValidRange, resolvePreset, type DateRange } from '@/lib/utils/dateRange';

import { ChurnReport } from './ChurnReport';
import { MrrReport } from './MrrReport';
import { PayoutsReport } from './PayoutsReport';
import { PlanDistributionReport } from './PlanDistributionReport';
import { RevenueReport } from './RevenueReport';
import { TopCreatorsReport } from './TopCreatorsReport';

/** The API rejects ranges longer than this. */
const MAX_REPORT_DAYS = 366;

/** S-45 Admin reports. Route /reports, finance and super admin. */
export function ReportsPage() {
  const [range, setRange] = useState<DateRange>(() => resolvePreset('last30'));
  const [rangeError, setRangeError] = useState<string>();

  const changeRange = (next: DateRange) => {
    const days = differenceInCalendarDays(new Date(next.to), new Date(next.from)) + 1;
    if (!isValidRange(next) || days > MAX_REPORT_DAYS) {
      setRangeError(`Pick a range of up to ${MAX_REPORT_DAYS} days.`);
      return;
    }
    setRangeError(undefined);
    setRange(next);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Revenue and subscription reports. Totals are always per currency."
        actions={<DateRangePicker value={range} onChange={changeRange} />}
      />
      {rangeError ? <Alert variant="warning">{rangeError}</Alert> : null}
      <Tabs defaultValue="revenue">
        <TabsList aria-label="Reports">
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="mrr">MRR</TabsTrigger>
          <TabsTrigger value="churn">Churn</TabsTrigger>
          <TabsTrigger value="plans">Plan distribution</TabsTrigger>
          <TabsTrigger value="creators">Top creators</TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
        </TabsList>
        <TabsContent value="revenue" className="pt-4">
          <RevenueReport range={range} />
        </TabsContent>
        <TabsContent value="mrr" className="pt-4">
          <MrrReport range={range} />
        </TabsContent>
        <TabsContent value="churn" className="pt-4">
          <ChurnReport range={range} />
        </TabsContent>
        <TabsContent value="plans" className="pt-4">
          <PlanDistributionReport range={range} />
        </TabsContent>
        <TabsContent value="creators" className="pt-4">
          <TopCreatorsReport range={range} />
        </TabsContent>
        <TabsContent value="payouts" className="pt-4">
          <PayoutsReport range={range} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
