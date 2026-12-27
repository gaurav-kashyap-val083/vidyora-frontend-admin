import { Navigate, Outlet } from 'react-router-dom';

import { Alert } from '@/components/ui/Alert';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { hasAnyStaffPermission, hasStaffPermission } from '@/lib/auth/permissions';

export function RequirePermission({
  permission,
  anyOf,
}: {
  permission?: string;
  anyOf?: string[];
}) {
  const { data: me, isPending } = useAdminMe();
  const required = anyOf ?? (permission ? [permission] : []);

  if (isPending) {
    return (
      <div className="text-sm text-fg-muted" role="status">
        Checking permissions…
      </div>
    );
  }

  if (!me) {
    return <Navigate to="/login" replace />;
  }

  const allowed =
    required.length === 0
      ? false
      : anyOf
        ? hasAnyStaffPermission(me, required)
        : hasStaffPermission(me, required[0]!);

  if (!allowed) {
    return (
      <Alert variant="error">
        You do not have permission to view this page. Contact a Super Admin if you need access.
      </Alert>
    );
  }

  return <Outlet />;
}
