import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ADMIN_ME_QUERY_KEY } from '@/features/auth/useAdminAuth';
import { UserModerationActions } from '@/features/users/UserModerationActions';
import { adminPanelApi, type AdminUserDetail } from '@/lib/api/endpoints/adminPanel';

vi.mock('@/lib/api/endpoints/adminPanel', () => ({
  adminPanelApi: { suspendUser: vi.fn(), banUser: vi.fn(), unsuspendUser: vi.fn() },
}));

const user: AdminUserDetail = {
  id: 'user-1',
  email: 'learner@vidyora.test',
  handle: 'learner',
  display_name: 'Learner',
  status: 'active',
  is_staff: false,
  email_verified: true,
  created_at: '2026-01-01T00:00:00Z',
  two_factor_enabled: false,
  locale: 'en',
  roles: [],
};

function renderActions(permissions: string[]) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(ADMIN_ME_QUERY_KEY, { display_name: 'Staff', permissions });
  render(
    <QueryClientProvider client={queryClient}>
      <UserModerationActions user={user} />
    </QueryClientProvider>,
  );
}

describe('UserModerationActions', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should hide ban when staff lacks users.ban', () => {
    renderActions(['users.suspend']);

    expect(screen.getByRole('button', { name: 'Suspend' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ban' })).not.toBeInTheDocument();
  });

  it('should require a reason when banning a user', async () => {
    vi.mocked(adminPanelApi.banUser).mockResolvedValue(undefined);
    renderActions(['users.ban']);

    fireEvent.click(screen.getByRole('button', { name: 'Ban' }));
    const confirm = screen.getByRole('button', { name: 'Ban user' });
    expect(confirm).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: 'Repeated spam' } });
    fireEvent.click(confirm);

    await waitFor(() =>
      expect(adminPanelApi.banUser).toHaveBeenCalledWith('user-1', { reason: 'Repeated spam' }),
    );
  });
});
