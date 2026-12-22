import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { adminAuthApi, type AdminMe } from '@/lib/api/endpoints/adminAuth';

/** Call inside vi.mock('@/lib/api/endpoints/adminAuth', ...) users; sets the signed-in admin. */
export function signInAs(me: AdminMe) {
  vi.mocked(adminAuthApi.me).mockResolvedValue(me);
}

export function renderWithProviders(ui: ReactElement, path = '/') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}
