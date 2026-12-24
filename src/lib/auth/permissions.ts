import type { AdminMe } from '@/lib/api/endpoints/adminAuth';

export function hasStaffPermission(me: AdminMe | null | undefined, permission: string): boolean {
  if (!me?.permissions?.length) {
    return false;
  }
  if (me.permissions.includes('*')) {
    return true;
  }
  return me.permissions.includes(permission);
}

export function hasAnyStaffPermission(
  me: AdminMe | null | undefined,
  permissions: string[],
): boolean {
  return permissions.some((permission) => hasStaffPermission(me, permission));
}
