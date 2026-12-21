import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useAdminMe } from '@/features/auth/useAdminAuth';

export function RequireAdmin() {
  const { data: me, error, isPending, isFetching, refetch } = useAdminMe();
  const location = useLocation();

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4 text-sm text-fg-muted">
        Checking admin session...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <Alert variant="error">We couldn&apos;t confirm your admin session.</Alert>
          <Button onClick={() => void refetch()} loading={isFetching}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (!me) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <Outlet />;
}
