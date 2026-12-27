import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';
import { UsersPage } from '@/features/users/UsersPage';

vi.mock('@/lib/api/endpoints/adminPanel', () => ({
  adminPanelApi: {
    listUsers: vi.fn(),
    exportUsersCsv: vi.fn(),
  },
}));

const mockedApi = vi.mocked(adminPanelApi);

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <UsersPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('UsersPage CSV export', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.listUsers.mockResolvedValue({
      items: [],
      meta: { page: 1, page_size: 20, total: 0, total_pages: 1 },
    });
  });

  it('calls exportUsersCsv when Export CSV is clicked', async () => {
    mockedApi.exportUsersCsv.mockResolvedValue('email,handle\na@x.com,user1\n');
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:users');
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /export csv/i }));

    await waitFor(() => {
      expect(mockedApi.exportUsersCsv).toHaveBeenCalledTimes(1);
    });

    createObjectURL.mockRestore();
    revokeObjectURL.mockRestore();
  });
});
