import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';

function mockResponse(init: { ok: boolean; status: number; json?: unknown }) {
  return {
    ok: init.ok,
    status: init.status,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: vi.fn().mockResolvedValue(init.json),
  } as unknown as Response;
}

describe('adminPanelApi video and password reset routes', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should post password reset for a user', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ ok: true, status: 204 }));
    await adminPanelApi.sendPasswordReset('user-1');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/admin/users/user-1/password-reset',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('should list admin videos with search params', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        ok: true,
        status: 200,
        json: { items: [], meta: { page: 1, page_size: 20, total: 0, total_pages: 0 } },
      }),
    );
    await adminPanelApi.listAdminVideos({ q: 'clip', page: 1, page_size: 20 });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/admin/videos?q=clip&page=1&page_size=20',
      expect.objectContaining({ method: 'GET' }),
    );
  });
});
