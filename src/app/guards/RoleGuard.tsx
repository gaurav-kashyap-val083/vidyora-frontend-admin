import { Lock } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';

import { PageHeader } from '@/components/layout/PageHeader';
import { buttonVariants } from '@/components/ui/buttonStyles';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  ADMIN_ROLE_LABEL,
  hasAnyRole,
  hasMinRole,
  useAdminRole,
  type AdminRole,
} from '@/lib/roles';

/**
 * Route element: renders child routes only when the signed-in admin holds `minRole` or higher.
 * This is UX; every API call is still authorised on the server.
 */
export function RoleGuard({
  minRole,
  allow,
}: {
  minRole: AdminRole;
  allow?: readonly AdminRole[];
}) {
  const role = useAdminRole();
  if (allow ? hasAnyRole(role, allow) : hasMinRole(role, minRole)) return <Outlet />;

  const needed = allow
    ? allow.map((item) => ADMIN_ROLE_LABEL[item]).join(' or ')
    : `${ADMIN_ROLE_LABEL[minRole]} role or higher`;

  return (
    <div className="space-y-6">
      <PageHeader title="Access restricted" />
      <div className="rounded-xl border border-line bg-surface">
        <EmptyState
          icon={<Lock className="h-6 w-6" strokeWidth={1.75} />}
          title="You don't have access to this area"
          description={`This area needs the ${needed}${allow ? ' role' : ''}. Ask a super admin if you need it.`}
          action={
            <Link to="/" className={buttonVariants({ variant: 'primary' })}>
              Back to overview
            </Link>
          }
        />
      </div>
    </div>
  );
}
