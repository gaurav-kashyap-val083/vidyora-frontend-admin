import { describe, expect, it } from 'vitest';

import { hasAnyStaffPermission, hasStaffPermission } from '@/lib/auth/permissions';
import type { AdminMe } from '@/lib/api/endpoints/adminAuth';

const superAdmin: AdminMe = {
  display_name: 'Super',
  roles: ['super_admin'],
  permissions: ['*'],
};

const support: AdminMe = {
  display_name: 'Support',
  roles: ['support'],
  permissions: ['metrics.read', 'users.read'],
};

describe('hasStaffPermission', () => {
  it('grants wildcard permissions', () => {
    expect(hasStaffPermission(superAdmin, 'settings.write')).toBe(true);
  });

  it('checks explicit grants', () => {
    expect(hasStaffPermission(support, 'users.read')).toBe(true);
    expect(hasStaffPermission(support, 'users.ban')).toBe(false);
  });

  it('denies when session is missing', () => {
    expect(hasStaffPermission(null, 'users.read')).toBe(false);
  });
});

describe('hasAnyStaffPermission', () => {
  it('returns true when one permission matches', () => {
    expect(hasAnyStaffPermission(support, ['users.ban', 'users.read'])).toBe(true);
  });
});
