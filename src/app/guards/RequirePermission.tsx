import { Navigate, Outlet } from 'react-router-dom';

import { Alert } from '@/components/ui/Alert';
import { useAdminMe } from '@/features/auth/useAdminAuth';
import { hasStaffPermission } from '@/lib/auth/permissions';

export function RequirePermission({ permission }: { permission: string }) {
  const { data: me, isPending } = useAdminMe();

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

  if (!hasStaffPermission(me, permission)) {
    return (
      <Alert variant="error">
        You do not have permission to view this page. Contact a Super Admin if you need access.
      </Alert>
    );
  }

  return <Outlet />;
}
