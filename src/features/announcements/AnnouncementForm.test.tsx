import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AnnouncementForm } from '@/features/announcements/AnnouncementForm';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';

vi.mock('@/lib/api/endpoints/adminPanel', () => ({
  adminPanelApi: {
    createAnnouncement: vi.fn(),
  },
}));

vi.mock('@/lib/api/endpoints/adminPlans', () => ({
  adminPlansApi: {
    list: vi.fn(),
  },
}));

const mockedApi = vi.mocked(adminPanelApi);

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AnnouncementForm />
    </QueryClientProvider>,
  );
}

describe('AnnouncementForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('requires an audience segment before saving a draft', async () => {
    renderForm();
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Launch' } });
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'We are live.' } });

    expect(screen.getByRole('button', { name: 'Save draft' })).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Audience'), { target: { value: 'all_creators' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));

    await waitFor(() =>
      expect(mockedApi.createAnnouncement).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Launch',
          body: 'We are live.',
          delivery: 'banner',
          audience: { segment: 'all_creators' },
        }),
      ),
    );
  });
});
