import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useCallback, useState, type ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { IconButton } from '@/components/ui/IconButton';
import { APP_ENVIRONMENT, type AppEnvironment } from '@/config/env';
import { ADMIN_IDLE_TIMEOUT_MS, ADMIN_IDLE_WARNING_MS } from '@/config/session';
import { useAdminLogout, useAdminMe } from '@/features/auth/useAdminAuth';
import { useIdleTimeout } from '@/lib/hooks/useIdleTimeout';
import { useTheme } from '@/lib/hooks/useTheme';
import { useAdminRole } from '@/lib/roles';
import { buildBreadcrumbs } from '@/lib/utils/breadcrumbs';
import { cn } from '@/lib/utils/cn';

import { EnvironmentBadge } from './EnvironmentBadge';
import { EnvironmentRibbon } from './EnvironmentRibbon';
import { SessionTimeoutDialog } from './SessionTimeoutDialog';
import { SidebarNav } from './SidebarNav';
import { SkipLink } from './SkipLink';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';

const MAIN_ID = 'main-content';
const SIDEBAR_KEY = 'vidyora-admin-sidebar-collapsed';

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === '1';
  } catch {
    return false;
  }
}

export interface AdminShellProps {
  /** Global search (users, channels, videos, payments). Supplied by the page layer. */
  searchSlot?: ReactNode;
  notificationsSlot?: ReactNode;
  environment?: AppEnvironment;
  idleTimeoutMs?: number;
  idleWarningMs?: number;
}

export function AdminShell({
  searchSlot,
  notificationsSlot,
  environment = APP_ENVIRONMENT,
  idleTimeoutMs = ADMIN_IDLE_TIMEOUT_MS,
  idleWarningMs = ADMIN_IDLE_WARNING_MS,
}: AdminShellProps) {
  const { data: me } = useAdminMe();
  const role = useAdminRole();
  const logout = useAdminLogout();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const signOut = useCallback(() => {
    void logout.mutateAsync().catch(() => undefined);
  }, [logout]);

  const idle = useIdleTimeout({
    idleMs: idleTimeoutMs,
    warningMs: idleWarningMs,
    onTimeout: signOut,
  });

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      const next = !current;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0');
      } catch {
        // ignore storage failures
      }
      return next;
    });
  };

  const name = me?.display_name ?? 'Staff';

  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SkipLink targetId={MAIN_ID} />
      <EnvironmentRibbon environment={environment} />

      <div className="flex min-h-screen">
        {mobileOpen ? (
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 z-drawer bg-overlay lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}

        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-drawer flex w-sidebar flex-col border-r border-line bg-surface transition-transform duration-base ease-standard lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
            collapsed && 'lg:w-sidebar-collapsed',
            mobileOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex h-topbar-mobile items-center border-b border-line px-5 sm:h-topbar">
            <div className={cn(collapsed && 'lg:sr-only')}>
              <p className="font-display text-lg font-bold tracking-tight text-fg">Vidyora</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                Admin
              </p>
            </div>
          </div>
          <SidebarNav role={role} collapsed={collapsed} onNavigate={() => setMobileOpen(false)} />
          <div className="hidden border-t border-line p-3 lg:block">
            <IconButton
              label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              onClick={toggleCollapsed}
              icon={
                collapsed ? (
                  <PanelLeftOpen aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
                ) : (
                  <PanelLeftClose aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
                )
              }
            />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-header flex h-topbar-mobile items-center gap-3 border-b border-line bg-surface/80 px-4 backdrop-blur sm:h-topbar sm:px-6">
            <IconButton
              label="Open navigation"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              icon={<Menu aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />}
            />
            <EnvironmentBadge environment={environment} />
            <div className="min-w-0 flex-1">{searchSlot}</div>
            {notificationsSlot}
            <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
            <UserMenu name={name} role={role} onSignOut={signOut} />
          </header>

          <main
            id={MAIN_ID}
            tabIndex={-1}
            className="flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-8"
          >
            <div className="mx-auto max-w-content space-y-4">
              <Breadcrumbs items={buildBreadcrumbs(location.pathname)} />
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <SessionTimeoutDialog
        open={idle.warning}
        remainingMs={idle.remainingMs}
        onStay={idle.stay}
        onSignOut={signOut}
        signingOut={logout.isPending}
      />
    </div>
  );
}
