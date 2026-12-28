import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { PlanPriceEditor } from '@/features/plans/PlanPriceEditor';
import { adminPlansApi, type AdminPlan } from '@/lib/api/endpoints/adminPlans';

vi.mock('@/lib/api/endpoints/adminPlans', () => ({
  adminPlansApi: {
    addPrice: vi.fn(),
  },
}));

const mockedApi = vi.mocked(adminPlansApi);

const plan: AdminPlan = {
  id: 'plan-1',
  key: 'creator',
  name: 'Creator',
  position: 2,
  is_public: true,
  is_active: true,
  highlight: false,
  prices: [
    {
      id: 'price-1',
      interval: 'month',
      currency: 'INR',
      amount_minor: 49900,
    },
  ],
  features: [],
};

function renderEditor() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <PlanPriceEditor plan={plan} />
    </QueryClientProvider>,
  );
}

describe('PlanPriceEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('adds a new monthly INR price version after confirm', async () => {
    mockedApi.addPrice.mockResolvedValue(plan);
    renderEditor();

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '599' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add price version' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Add price' }));

    await waitFor(() =>
      expect(mockedApi.addPrice).toHaveBeenCalledWith('plan-1', {
        interval: 'month',
        currency: 'INR',
        amount_minor: 59900,
      }),
    );
  });
});
