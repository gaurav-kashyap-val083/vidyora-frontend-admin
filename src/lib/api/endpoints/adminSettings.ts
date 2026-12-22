import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { jsonBody, type Schemas } from '@/lib/api/adminQuery';
import { apiRequest } from '@/lib/api/client';

export type SettingsValues = Schemas['SettingsOut']['values'];
export type EmailTemplateOut = Schemas['EmailTemplateOut'];
export type EmailTemplateUpdate = Schemas['EmailTemplateUpdate'];
export type EmailTemplateListItem = Schemas['EmailTemplateListItem'];
export type EmailTemplateTestOut = Schemas['EmailTemplateTestOut'];

export const adminSettingsApi = {
  get: (signal?: AbortSignal) => apiRequest<Schemas['SettingsOut']>('/admin/settings', { signal }),
  /** `null` clears a setting back to its default. */
  update: (values: Record<string, unknown>) =>
    apiRequest<Schemas['SettingsOut']>('/admin/settings', {
      method: 'PUT',
      body: jsonBody({ values }),
    }),
  templates: (signal?: AbortSignal) =>
    apiRequest<EmailTemplateListItem[]>('/admin/email-templates', { signal }),
  testSend: (key: string) =>
    apiRequest<EmailTemplateTestOut>(
      `/admin/email-templates/${encodeURIComponent(key)}/test-send`,
      { method: 'POST' },
    ),
  template: (key: string, signal?: AbortSignal) =>
    apiRequest<EmailTemplateOut>(`/admin/email-templates/${encodeURIComponent(key)}`, { signal }),
  updateTemplate: (key: string, body: EmailTemplateUpdate) =>
    apiRequest<EmailTemplateOut>(`/admin/email-templates/${encodeURIComponent(key)}`, {
      method: 'PUT',
      body: jsonBody(body),
    }),
};

export const settingsKeys = {
  all: ['admin', 'settings'] as const,
  templates: ['admin', 'email-templates'] as const,
  template: (key: string) => ['admin', 'email-template', key] as const,
};

export function useAdminSettings() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: ({ signal }) => adminSettingsApi.get(signal),
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminSettingsApi.update,
    onSuccess: (data) => queryClient.setQueryData(settingsKeys.all, data),
  });
}

export function useEmailTemplates() {
  return useQuery({
    queryKey: settingsKeys.templates,
    queryFn: ({ signal }) => adminSettingsApi.templates(signal),
  });
}

export function useTestSendEmailTemplate() {
  return useMutation({ mutationFn: (key: string) => adminSettingsApi.testSend(key) });
}

export function useEmailTemplate(key: string | null) {
  return useQuery({
    queryKey: settingsKeys.template(key ?? ''),
    queryFn: ({ signal }) => adminSettingsApi.template(key ?? '', signal),
    enabled: Boolean(key),
    retry: false,
  });
}

export function useUpdateEmailTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ key, body }: { key: string; body: EmailTemplateUpdate }) =>
      adminSettingsApi.updateTemplate(key, body),
    onSuccess: (data) => {
      queryClient.setQueryData(settingsKeys.template(data.key), data);
      void queryClient.invalidateQueries({ queryKey: settingsKeys.templates });
    },
  });
}
