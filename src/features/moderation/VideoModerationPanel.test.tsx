import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { VideoModerationPanel } from '@/features/moderation/VideoModerationPanel';
import { adminPanelApi } from '@/lib/api/endpoints/adminPanel';

vi.mock('@/features/auth/useAdminAuth', () => ({
  useAdminMe: () => ({ data: { permissions: ['videos.read', 'videos.moderate'] } }),
}));

vi.mock('@/lib/api/endpoints/adminPanel', () => ({
  adminPanelApi: {
    listAdminVideos: vi.fn(),
    moderateAdminVideo: vi.fn(),
  },
}));

const mockedApi = vi.mocked(adminPanelApi);

function renderPanel() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <VideoModerationPanel />
    </QueryClientProvider>,
  );
}

describe('VideoModerationPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.listAdminVideos.mockResolvedValue({
      items: [
        {
          id: 'video-1',
          public_id: 'pubvideo01',
          title: 'Flagged clip',
          channel_id: 'channel-1',
          channel_handle: 'creator',
          channel_name: 'Creator Channel',
          status: 'ready',
          visibility: 'public',
          publish_state: 'published',
          moderation_state: 'ok',
          age_restricted: false,
          view_count: 4,
          created_at: '2026-01-01T00:00:00Z',
        },
      ],
      meta: { page: 1, page_size: 20, total: 1, total_pages: 1 },
    });
  });

  it('should list videos from the admin videos API', async () => {
    renderPanel();
    expect(await screen.findByText('Flagged clip')).toBeInTheDocument();
    expect(mockedApi.listAdminVideos).toHaveBeenCalled();
  });

  it('should moderate a video with a reason code', async () => {
    mockedApi.moderateAdminVideo.mockResolvedValue({
      id: 'video-1',
      public_id: 'pubvideo01',
      title: 'Flagged clip',
      channel_id: 'channel-1',
      channel_handle: 'creator',
      channel_name: 'Creator Channel',
      status: 'ready',
      visibility: 'public',
      publish_state: 'published',
      moderation_state: 'hidden',
      age_restricted: false,
      view_count: 4,
      created_at: '2026-01-01T00:00:00Z',
    });
    renderPanel();
    fireEvent.click(await screen.findByRole('button', { name: 'Moderate' }));
    fireEvent.change(screen.getByLabelText('Reason code'), { target: { value: 'spam' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply action' }));

    await waitFor(() =>
      expect(mockedApi.moderateAdminVideo).toHaveBeenCalledWith('video-1', {
        action: 'hide',
        reason_code: 'spam',
        note: null,
      }),
    );
  });
});
