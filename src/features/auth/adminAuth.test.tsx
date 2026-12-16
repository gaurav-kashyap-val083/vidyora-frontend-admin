import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RequireAdmin } from '@/app/guards/RequireAdmin';
import { ApiClientError } from '@/lib/api/client';
import { adminAuthApi } from '@/lib/api/endpoints/adminAuth';
import { AdminLoginPage } from '@/features/auth/AdminLoginPage';

vi.mock('@/lib/api/endpoints/adminAuth', () => ({
  adminAuthApi: {
    login: vi.fn(),
    verifyTwoFactor: vi.fn(),
    me: vi.fn(),
    logout: vi.fn(),
  },
}));

const mockedApi = vi.mocked(adminAuthApi);

function renderWithProviders(ui: React.ReactElement, initialEntry = '/') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

function LoginLocation() {
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? 'none';
  return <div>login-page from:{from}</div>;
}

function ProtectedPage() {
  return <div>protected-admin-page</div>;
}

describe('admin auth shell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects unauthenticated admin users to /login', async () => {
    mockedApi.me.mockRejectedValue(
      new ApiClientError(401, {
        error: {
          code: 'AUTH_REQUIRED',
          message: 'Administrator sign-in is required.',
          details: [],
        },
        request_id: 'req-1',
      }),
    );

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginLocation />} />
        <Route element={<RequireAdmin />}>
          <Route path="/" element={<ProtectedPage />} />
        </Route>
      </Routes>,
    );

    expect(await screen.findByText('login-page from:/')).toBeInTheDocument();
    expect(screen.queryByText('protected-admin-page')).not.toBeInTheDocument();
  });

  it('renders protected content for an authenticated admin session', async () => {
    mockedApi.me.mockResolvedValue({ display_name: 'Admin User' });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginLocation />} />
        <Route element={<RequireAdmin />}>
          <Route path="/" element={<ProtectedPage />} />
        </Route>
      </Routes>,
    );

    expect(await screen.findByText('protected-admin-page')).toBeInTheDocument();
  });

  it('completes login and 2FA verification', async () => {
    mockedApi.me.mockRejectedValue(
      new ApiClientError(401, {
        error: {
          code: 'AUTH_REQUIRED',
          message: 'Administrator sign-in is required.',
          details: [],
        },
        request_id: 'req-2',
      }),
    );
    mockedApi.login.mockResolvedValue({ challenge: 'challenge-123', enrollment: null });
    mockedApi.verifyTwoFactor.mockResolvedValue({ backup_codes: [] });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<AdminLoginPage />} />
        <Route path="/" element={<div>admin-home</div>} />
      </Routes>,
      '/login',
    );

    await screen.findByRole('heading', { name: 'Staff sign in' });

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'admin@vidyora.test' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Str0ng!Passw0rd#2026' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByLabelText('Authentication code');
    expect(mockedApi.login).toHaveBeenCalledWith({
      email: 'admin@vidyora.test',
      password: 'Str0ng!Passw0rd#2026',
      remember_me: false,
    });

    // After verification the hook fetches /me; return an authenticated admin.
    mockedApi.me.mockResolvedValue({ display_name: 'Admin User' });

    fireEvent.change(screen.getByLabelText('Authentication code'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Verify and sign in' }));

    await waitFor(() => {
      expect(mockedApi.verifyTwoFactor).toHaveBeenCalledWith({
        challenge: 'challenge-123',
        code: '123456',
      });
    });
    expect(await screen.findByText('admin-home')).toBeInTheDocument();
  });
});
