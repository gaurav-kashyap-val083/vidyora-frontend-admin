import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiClientError } from '@/lib/api/client';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { SettingsPage } from '@/features/settings/SettingsPage';

vi.mock('@/features/auth/useAdminAuth', () => ({
  useAdminMe: () => ({ data: { permissions: ['settings.read'] } }),
}));

vi.mock('@/lib/api/endpoints/adminPanel', () => ({
  adminPanelApi: {
    getSettings: vi.fn(),
    getEmailTemplate: vi.fn(),
  },
}));

const mockedApi = vi.mocked(adminPanelApi);

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <SettingsPage />
    </QueryClientProvider>,
  );
}

describe('SettingsPage welcome template', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.getSettings.mockResolvedValue({
      items: [],
      maintenance_mode: false,
      maintenance_message: '',
    });
  });

  it('shows guidance when the welcome template is missing', async () => {
    mockedApi.getEmailTemplate.mockRejectedValue(
      new ApiClientError(404, {
        error: { code: 'NOT_FOUND', message: 'Template not found.', details: [] },
        request_id: 'req-404',
      }),
    );

    renderPage();
    expect(
      await screen.findByText(/welcome email template is not configured/i),
    ).toBeInTheDocument();
  });
});
