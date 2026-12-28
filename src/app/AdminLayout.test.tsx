import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { AdminLayout } from '@/app/layouts/AdminLayout';

vi.mock('@/features/auth/useAdminAuth', () => ({
  useAdminMe: () => ({
    data: {
      display_name: 'Super Admin',
      roles: ['super_admin'],
      permissions: ['*'],
    },
  }),
  useAdminLogout: () => ({
    isPending: false,
    mutate: vi.fn(),
    mutateAsync: vi.fn().mockResolvedValue(undefined),
  }),
}));

describe('AdminLayout', () => {
  it('renders grouped sidebar navigation and header profile without an environment banner', () => {
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/']}>
          <AdminLayout />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(
      screen.queryByText(/Local environment\. Data here is not real customer data\./i),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Local')).toBeInTheDocument();
    expect(screen.getByText('OPERATE')).toBeInTheDocument();
    expect(screen.getByText('MONEY')).toBeInTheDocument();
    expect(screen.getByText('PLATFORM')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Taxonomy' })).toHaveAttribute('href', '/taxonomy');
    expect(screen.getByRole('link', { name: 'Plans & pricing' })).toHaveAttribute('href', '/plans');
    expect(screen.getByRole('link', { name: 'Payments' })).toHaveAttribute('href', '/payments');
    expect(screen.getByRole('link', { name: 'Coupons' })).toHaveAttribute('href', '/coupons');
    expect(screen.getByRole('link', { name: 'Audit logs' })).toHaveAttribute('href', '/audit-logs');
    expect(screen.getByRole('button', { name: /Super Admin/i })).toBeInTheDocument();
  });
});
