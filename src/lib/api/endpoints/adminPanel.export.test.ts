import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiClientError } from '@/lib/api/client';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';

function mockResponse(init: {
  ok: boolean;
  status: number;
  text?: string;
  json?: unknown;
  headers?: Record<string, string>;
}) {
  return {
    ok: init.ok,
    status: init.status,
    headers: new Headers(init.headers ?? {}),
    text: vi.fn().mockResolvedValue(init.text ?? ''),
    json: vi.fn().mockResolvedValue(init.json),
  } as unknown as Response;
}

describe('adminPanelApi.exportUsersCsv', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns CSV text on success', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        ok: true,
        status: 200,
        headers: { 'content-type': 'text/csv' },
        text: 'email,handle\na@x.com,user1\n',
      }),
    );

    await expect(adminPanelApi.exportUsersCsv()).resolves.toBe('email,handle\na@x.com,user1\n');
  });

  it('requests the admin users export URL with session cookies', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ ok: true, status: 200, text: 'email\n' }));

    await adminPanelApi.exportUsersCsv();

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/admin/users/export',
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
      }),
    );
  });

  it('returns an empty string for an empty CSV body', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ ok: true, status: 200, text: '' }));

    await expect(adminPanelApi.exportUsersCsv()).resolves.toBe('');
  });

  it('throws ApiClientError on non-success responses', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        ok: false,
        status: 403,
        json: {
          error: { code: 'FORBIDDEN', message: 'You do not have access to this action.' },
          request_id: 'req-403',
        },
      }),
    );

    const err = await adminPanelApi.exportUsersCsv().catch((caught) => caught);
    expect(err).toBeInstanceOf(ApiClientError);
    expect(err).toMatchObject({
      status: 403,
      message: 'You do not have access to this action.',
    });
  });
});
