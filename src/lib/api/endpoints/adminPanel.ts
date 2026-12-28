import { apiRequest, apiTextRequest } from '@/lib/api/client';

export interface PageMeta {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface PlatformOverview {
  day?: string | null;
  new_users: number;
  dau: number;
  mau: number;
  active_creators: number;
  uploads: number;
  watch_seconds: number;
  paid_channels: number;
  churned_channels: number;
  storage_bytes: number;
  total_users: number;
  total_channels: number;
  open_moderation_cases: number;
}

export interface SystemHealth {
  status: 'ok' | 'degraded';
  database: 'ok' | 'error';
  redis: 'ok' | 'error' | 'skipped';
}

export interface AdminUserListItem {
  id: string;
  email: string;
  handle: string;
  display_name: string;
  status: string;
  is_staff: boolean;
  email_verified: boolean;
  created_at: string;
  last_login_at?: string | null;
}

export interface AdminUserDetail extends AdminUserListItem {
  two_factor_enabled: boolean;
  suspended_until?: string | null;
  country_code?: string | null;
  locale: string;
  roles: string[];
}

export interface AdminUserList {
  items: AdminUserListItem[];
  meta: PageMeta;
}

export interface AdminChannelListItem {
  id: string;
  handle: string;
  name: string;
  status: string;
  is_verified: boolean;
  plan_key: string;
  owner_id: string;
  owner_display_name: string;
  follower_count: number;
  video_count: number;
  created_at: string;
}

export interface AdminChannelDetail extends AdminChannelListItem {
  plan_id: string;
  description?: string | null;
  storage_used_bytes: number;
}

export interface AdminChannelList {
  items: AdminChannelListItem[];
  meta: PageMeta;
}

export interface ModerationCase {
  id: string;
  status: string;
  target_type: string;
  target_id: string;
  severity: number;
  report_count: number;
  assigned_to?: string | null;
  claimed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminVideo {
  id: string;
  public_id: string;
  title: string;
  channel_id: string;
  channel_handle: string;
  channel_name: string;
  status: string;
  visibility: string;
  publish_state: string;
  moderation_state: string;
  age_restricted: boolean;
  view_count: number;
  created_at: string;
}

export interface AdminVideoList {
  items: AdminVideo[];
  meta: PageMeta;
}

export type AdminVideoModerateAction = 'hide' | 'remove' | 'restore' | 'age_restrict';

export interface ModerationCaseList {
  items: ModerationCase[];
  meta: PageMeta;
}

export interface AuditLog {
  id: number;
  occurred_at: string;
  actor_id?: string | null;
  actor_ip?: string | null;
  action: string;
  target_type: string;
  target_id?: string | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  request_id?: string | null;
}

export interface AuditLogQuery {
  q?: string;
  actor?: string;
  action?: string;
  target_type?: string;
  target_id?: string;
  from?: string;
  to?: string;
  page?: number;
  page_size?: number;
}

export interface AuditLogList {
  items: AuditLog[];
  meta: PageMeta;
}

export interface AdminCategory {
  id: string;
  parent_id?: string | null;
  slug: string;
  name: string;
  icon?: string | null;
  color?: string | null;
  position: number;
  is_active: boolean;
}

export interface Tag {
  id: string;
  slug: string;
  name: string;
  usage_count: number;
}

export interface ReservedHandle {
  handle: string;
  reason?: string | null;
}

export interface SiteSetting {
  key: string;
  value: unknown;
  description?: string | null;
}

export interface SiteSettings {
  items: SiteSetting[];
  maintenance_mode: boolean;
  maintenance_message?: string | null;
}

export type AnnouncementSegment =
  'all_users' | 'all_creators' | 'plan_subscribers' | 'past_due_owners' | 'country';

export interface AnnouncementAudience {
  segment: AnnouncementSegment;
  plan_id?: string;
  country_code?: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  delivery: string;
  audience?: AnnouncementAudience | Record<string, never>;
  status: string;
  scheduled_at?: string | null;
  sent_at?: string | null;
  created_at: string;
}

export interface AnnouncementList {
  items: Announcement[];
  meta: PageMeta;
}

export interface ReportDescriptor {
  key: string;
  title: string;
  description: string;
}

export interface ReportList {
  items: ReportDescriptor[];
}

export interface EmailTemplate {
  key: string;
  subject: string;
  body_mjml: string;
  variables: string[];
  updated_at: string;
}

function qs(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value));
    }
  }
  const encoded = search.toString();
  return encoded ? `?${encoded}` : '';
}

export const adminPanelApi = {
  metricsOverview: (signal?: AbortSignal) =>
    apiRequest<PlatformOverview>('/admin/metrics/overview', { signal }),

  systemHealth: (signal?: AbortSignal) =>
    apiRequest<SystemHealth>('/admin/system/health', { signal }),

  listUsers: (params: { q?: string; page?: number; page_size?: number }, signal?: AbortSignal) =>
    apiRequest<AdminUserList>(`/admin/users${qs(params)}`, { signal }),

  getUser: (userId: string, signal?: AbortSignal) =>
    apiRequest<AdminUserDetail>(`/admin/users/${userId}`, { signal }),

  userActivity: (userId: string, signal?: AbortSignal) =>
    apiRequest<AuditLogList>(`/admin/users/${userId}/activity`, { signal }),

  suspendUser: (userId: string, body: { reason: string; until?: string | null }) =>
    apiRequest<void>(`/admin/users/${userId}/suspend`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  banUser: (userId: string, body: { reason: string }) =>
    apiRequest<void>(`/admin/users/${userId}/ban`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  unsuspendUser: (userId: string) =>
    apiRequest<void>(`/admin/users/${userId}/unsuspend`, { method: 'POST' }),

  sendPasswordReset: (userId: string) =>
    apiRequest<void>(`/admin/users/${userId}/password-reset`, { method: 'POST' }),

  exportUsersCsv: () => apiTextRequest('/admin/users/export'),

  listChannels: (params: { q?: string; page?: number; page_size?: number }, signal?: AbortSignal) =>
    apiRequest<AdminChannelList>(`/admin/channels${qs(params)}`, { signal }),

  getChannel: (channelId: string, signal?: AbortSignal) =>
    apiRequest<AdminChannelDetail>(`/admin/channels/${channelId}`, { signal }),

  verifyChannel: (channelId: string, verified: boolean) =>
    apiRequest<AdminChannelDetail>(`/admin/channels/${channelId}/verify`, {
      method: 'POST',
      body: JSON.stringify({ verified }),
    }),

  suspendChannel: (channelId: string, reason: string) =>
    apiRequest<AdminChannelDetail>(`/admin/channels/${channelId}/suspend`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  planOverride: (channelId: string, plan_id: string, reason: string) =>
    apiRequest<AdminChannelDetail>(`/admin/channels/${channelId}/plan-override`, {
      method: 'POST',
      body: JSON.stringify({ plan_id, reason }),
    }),

  listAdminVideos: (
    params: { q?: string; moderation_state?: string; page?: number; page_size?: number },
    signal?: AbortSignal,
  ) => apiRequest<AdminVideoList>(`/admin/videos${qs(params)}`, { signal }),

  moderateAdminVideo: (
    videoId: string,
    body: { action: AdminVideoModerateAction; reason_code: string; note?: string | null },
  ) =>
    apiRequest<AdminVideo>(`/admin/videos/${videoId}/moderate`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  listModerationCases: (
    params: { status?: string; page?: number; page_size?: number },
    signal?: AbortSignal,
  ) => apiRequest<ModerationCaseList>(`/admin/moderation/cases${qs(params)}`, { signal }),

  claimCase: (caseId: string) =>
    apiRequest<ModerationCase>(`/admin/moderation/cases/${caseId}/claim`, { method: 'POST' }),

  moderationAction: (
    caseId: string,
    body: { action: string; reason_code: string; note?: string | null },
  ) =>
    apiRequest(`/admin/moderation/cases/${caseId}/actions`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  listCategories: (signal?: AbortSignal) =>
    apiRequest<AdminCategory[]>('/admin/categories', { signal }),

  createCategory: (body: { slug: string; name: string; position?: number }) =>
    apiRequest<AdminCategory>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  patchCategory: (
    categoryId: string,
    body: { name?: string; position?: number; is_active?: boolean },
  ) =>
    apiRequest<AdminCategory>(`/admin/categories/${categoryId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  listTags: (q?: string, signal?: AbortSignal) =>
    apiRequest<Tag[]>(`/admin/tags${q ? `?q=${encodeURIComponent(q)}` : ''}`, { signal }),

  mergeTag: (tagId: string, into_tag_id: string) =>
    apiRequest<Tag>(`/admin/tags/${tagId}/merge`, {
      method: 'POST',
      body: JSON.stringify({ into_tag_id }),
    }),

  listReservedHandles: (signal?: AbortSignal) =>
    apiRequest<ReservedHandle[]>('/admin/reserved-handles', { signal }),

  createReservedHandle: (body: { handle: string; reason?: string }) =>
    apiRequest<ReservedHandle>('/admin/reserved-handles', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  deleteReservedHandle: (handle: string) =>
    apiRequest<void>(`/admin/reserved-handles/${encodeURIComponent(handle)}`, { method: 'DELETE' }),

  listAuditLogs: (params: AuditLogQuery, signal?: AbortSignal) =>
    apiRequest<AuditLogList>(
      `/admin/audit-logs${qs({
        q: params.q,
        actor: params.actor,
        action: params.action,
        target_type: params.target_type,
        target_id: params.target_id,
        from: params.from,
        to: params.to,
        page: params.page,
        page_size: params.page_size,
      })}`,
      { signal },
    ),

  exportAuditLogsCsv: (params: Omit<AuditLogQuery, 'page' | 'page_size'> = {}) =>
    apiTextRequest(
      `/admin/audit-logs/export${qs({
        q: params.q,
        actor: params.actor,
        action: params.action,
        target_type: params.target_type,
        target_id: params.target_id,
        from: params.from,
        to: params.to,
      })}`,
    ),

  getSettings: (signal?: AbortSignal) => apiRequest<SiteSettings>('/admin/settings', { signal }),

  patchSettings: (body: {
    maintenance_mode?: boolean;
    maintenance_message?: string | null;
    platform_name?: string;
    support_email?: string;
    default_currency?: string;
  }) =>
    apiRequest<SiteSettings>('/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  listAnnouncements: (page = 1, signal?: AbortSignal) =>
    apiRequest<AnnouncementList>(`/admin/announcements?page=${page}`, { signal }),

  getEmailTemplate: (key: string, signal?: AbortSignal) =>
    apiRequest<EmailTemplate>(`/admin/email-templates/${encodeURIComponent(key)}`, { signal }),

  updateEmailTemplate: (key: string, body: { subject: string; body_mjml: string }) =>
    apiRequest<EmailTemplate>(`/admin/email-templates/${encodeURIComponent(key)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  testEmailTemplate: (key: string, to_email: string) =>
    apiRequest<{ status: string; message: string }>(
      `/admin/email-templates/${encodeURIComponent(key)}/test`,
      {
        method: 'POST',
        body: JSON.stringify({ to_email }),
      },
    ),

  createAnnouncement: (body: {
    title: string;
    body: string;
    delivery?: 'banner' | 'email' | 'both';
    audience: AnnouncementAudience;
    scheduled_at?: string | null;
  }) =>
    apiRequest<Announcement>('/admin/announcements', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  sendAnnouncement: (announcementId: string) =>
    apiRequest<Announcement>(`/admin/announcements/${announcementId}/send`, { method: 'POST' }),

  listReports: (signal?: AbortSignal) => apiRequest<ReportList>('/admin/reports', { signal }),

  downloadReport: async (report: string) => {
    const response = await fetch(`/api/v1/admin/reports/${encodeURIComponent(report)}`, {
      credentials: 'include',
    });
    if (!response.ok) {
      throw new Error('Failed to download report');
    }
    return response.text();
  },
};
