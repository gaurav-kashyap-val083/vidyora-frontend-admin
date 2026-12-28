import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuditLogsPage } from '@/features/audit/AuditLogsPage';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';

vi.mock('@/lib/api/endpoints/adminPanel', () => ({
  adminPanelApi: {
    listAuditLogs: vi.fn(),
    exportAuditLogsCsv: vi.fn(),
  },
}));

const mockedApi = vi.mocked(adminPanelApi);

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuditLogsPage />
    </QueryClientProvider>,
  );
}

describe('AuditLogsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.listAuditLogs.mockResolvedValue({
      items: [
        {
          id: 1,
          occurred_at: '2026-12-01T08:30:00Z',
          actor_id: '11111111-1111-1111-1111-111111111111',
          actor_ip: '203.0.113.10',
          action: 'user.suspend',
          target_type: 'user',
          target_id: '22222222-2222-2222-2222-222222222222',
          before: { status: 'active' },
          after: { status: 'suspended' },
        },
      ],
      meta: { page: 1, page_size: 20, total: 1, total_pages: 1 },
    });
  });

  it('sends S-42 filters to the audit list API', async () => {
    renderPage();
    expect(await screen.findByText('user.suspend')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Action'), { target: { value: 'user.suspend' } });
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-12-01' } });

    await waitFor(() =>
      expect(mockedApi.listAuditLogs).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'user.suspend',
          from: '2026-12-01',
          page: 1,
          page_size: 20,
        }),
        expect.anything(),
      ),
    );
  });

  it('exports the current audit filters as CSV', async () => {
    mockedApi.exportAuditLogsCsv.mockResolvedValue('occurred_at,action\n');
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:audit');
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    renderPage();
    fireEvent.change(await screen.findByLabelText('Action'), {
      target: { value: 'user.suspend' },
    });
    await waitFor(() =>
      expect(mockedApi.listAuditLogs).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'user.suspend' }),
        expect.anything(),
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: /export csv/i }));

    await waitFor(() =>
      expect(mockedApi.exportAuditLogsCsv).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'user.suspend' }),
      ),
    );

    createObjectURL.mockRestore();
    revokeObjectURL.mockRestore();
  });
});
