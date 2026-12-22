import { apiRequest } from '@/lib/api/client';

export interface AdminLoginPayload {
  email: string;
  password: string;
  remember_me?: boolean;
}

export interface AdminChallenge {
  challenge: string;
  enrollment?: {
    secret: string;
    qr_image: string;
  } | null;
}

export type AdminRole = 'support' | 'moderator' | 'finance' | 'super_admin';

export interface AdminMe {
  display_name: string;
  role?: AdminRole;
  roles?: AdminRole[];
  two_factor_enabled?: boolean;
}

export interface AdminVerifyPayload {
  challenge: string;
  code: string;
}

export interface BackupCodesOut {
  backup_codes: string[];
}

export const adminAuthApi = {
  login: (payload: AdminLoginPayload) =>
    apiRequest<AdminChallenge>('/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ ...payload, remember_me: payload.remember_me ?? false }),
    }),

  verifyTwoFactor: (payload: AdminVerifyPayload) =>
    apiRequest<BackupCodesOut>('/admin/auth/2fa/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: (signal?: AbortSignal) => apiRequest<AdminMe>('/admin/auth/me', { signal }),

  logout: () =>
    apiRequest<void>('/admin/auth/logout', {
      method: 'POST',
    }),
};
