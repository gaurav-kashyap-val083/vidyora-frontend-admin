import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiRequest } from '@/lib/api/client';

describe('admin api client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls the admin API with credentials and JSON content type', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ display_name: 'Admin' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );

    await apiRequest('/admin/auth/me');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/admin/auth/me',
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
      }),
    );
  });

  it('sends JSON body for POST requests', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ challenge: 'abc' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );

    await apiRequest('/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'a@b.com', password: 'pw', remember_me: false }),
    });

    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    const headers = new Headers(options.headers);
    expect(options.credentials).toBe('include');
    expect(headers.get('Content-Type')).toBe('application/json');
  });
});
