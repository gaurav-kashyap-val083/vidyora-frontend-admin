import { createElement, Fragment, type ReactNode } from 'react';

import { useAdminMe } from '@/features/auth/useAdminAuth';
import type { AdminMe, AdminRole } from '@/lib/api/endpoints/adminAuth';

export type { AdminRole };

/** Rank order: support < moderator < finance < super_admin. */
export const ADMIN_ROLE_RANK: Record<AdminRole, number> = {
  support: 1,
  moderator: 2,
  finance: 3,
  super_admin: 4,
};

export const ADMIN_ROLE_LABEL: Record<AdminRole, string> = {
  support: 'Support',
  moderator: 'Moderator',
  finance: 'Finance',
  super_admin: 'Super admin',
};

function isAdminRole(value: unknown): value is AdminRole {
  return typeof value === 'string' && value in ADMIN_ROLE_RANK;
}

/** Highest-ranked role the account holds, or null when the API sent none. */
export function resolveAdminRole(me: Pick<AdminMe, 'role' | 'roles'> | null | undefined) {
  if (!me) return null;
  const held = [me.role, ...(me.roles ?? [])].filter(isAdminRole);
  if (held.length === 0) return null;
  return held.reduce((top, role) => (ADMIN_ROLE_RANK[role] > ADMIN_ROLE_RANK[top] ? role : top));
}

/** Least privilege: an unknown role never satisfies a requirement above support. */
export function hasMinRole(role: AdminRole | null | undefined, minRole: AdminRole): boolean {
  const effective: AdminRole = role ?? 'support';
  return ADMIN_ROLE_RANK[effective] >= ADMIN_ROLE_RANK[minRole];
}

/**
 * Explicit allow-list check for destinations the rank model cannot express
 * (e.g. moderation is open to moderators but not finance). super_admin must be listed.
 */
export function hasAnyRole(role: AdminRole | null | undefined, allowed: readonly AdminRole[]) {
  return role ? allowed.includes(role) : false;
}

export function useAdminRole(): AdminRole | null {
  const { data: me } = useAdminMe();
  return resolveAdminRole(me);
}

export function RoleGate({
  minRole,
  allow,
  children,
  fallback = null,
}: {
  minRole: AdminRole;
  /** Explicit allow-list; when given it replaces the rank check. */
  allow?: readonly AdminRole[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const role = useAdminRole();
  const permitted = allow ? hasAnyRole(role, allow) : hasMinRole(role, minRole);
  return createElement(Fragment, null, permitted ? children : fallback);
}
