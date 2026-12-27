import {
  Bell,
  CreditCard,
  FileText,
  Flag,
  FolderTree,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Megaphone,
  Menu,
  Search,
  Settings,
  Shield,
  TicketPercent,
  Tv,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAdminLogout, useAdminMe } from '@/features/auth/useAdminAuth';
import { hasAnyStaffPermission, hasStaffPermission } from '@/lib/auth/permissions';
import { useIdleTimeout } from '@/lib/hooks/useIdleTimeout';
import { cn } from '@/lib/utils/cn';

const IDLE_TIMEOUT_MS = 15 * 60 * 1000;

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  permission?: string;
  anyOf?: string[];
}

const navItems: NavItem[] = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true, permission: 'metrics.read' },
  { to: '/users', label: 'Users', icon: Users, permission: 'users.read' },
  { to: '/channels', label: 'Channels', icon: Tv, permission: 'channels.read' },
  { to: '/moderation', label: 'Moderation', icon: Flag, permission: 'moderation.read' },
  {
    to: '/taxonomy',
    label: 'Taxonomy',
    icon: FolderTree,
    anyOf: ['moderation.read', 'taxonomy.write'],
  },
  { to: '/plans', label: 'Plans', icon: Shield, permission: 'plans.read' },
  { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/coupons', label: 'Coupons', icon: TicketPercent },
  { to: '/reports', label: 'Reports', icon: FileText, permission: 'reports.read' },
  {
    to: '/announcements',
    label: 'Announcements',
    icon: Megaphone,
    permission: 'announcements.read',
  },
  { to: '/audit-logs', label: 'Audit logs', icon: Bell, permission: 'audit.read' },
  { to: '/settings', label: 'Settings', icon: Settings, permission: 'settings.read' },
];

export function AdminLayout() {
  const { data: me } = useAdminMe();
  const logout = useAdminLogout();
  const [mobileOpen, setMobileOpen] = useState(false);
  const visibleItems = navItems.filter((item) => {
    if (item.anyOf?.length) {
      return hasAnyStaffPermission(me, item.anyOf);
    }
    if (item.permission) {
      return hasStaffPermission(me, item.permission);
    }
    return true;
  });

  useIdleTimeout(() => logout.mutate(), IDLE_TIMEOUT_MS);

  return (
    <div className="min-h-screen bg-canvas text-fg">
      <div className="flex min-h-screen">
        {mobileOpen ? (
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 z-30 bg-overlay/40 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}

        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-line bg-surface transition-transform lg:static lg:translate-x-0',
            mobileOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex h-16 items-center border-b border-line px-5">
            <div>
              <p className="font-display text-lg font-bold tracking-tight text-fg">Vidyora</p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-muted">
                Admin
              </p>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
            <ul className="space-y-1">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition',
                          isActive
                            ? 'bg-primary-soft text-primary'
                            : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
                        )
                      }
                    >
                      <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="border-t border-line p-3">
            <div className="rounded-lg bg-surface-2 px-3 py-2">
              <p className="truncate text-sm font-medium text-fg">{me?.display_name ?? 'Staff'}</p>
              {me?.roles?.length ? (
                <div className="mt-1 flex flex-wrap gap-1">
                  {me.roles.map((role) => (
                    <Badge key={role} variant="primary">
                      {role.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-fg-muted">Signed in</p>
              )}
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur sm:px-6">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-fg-muted hover:bg-surface-2 hover:text-fg lg:hidden"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>

            <div className="min-w-0 flex-1">
              <label htmlFor="admin-search" className="sr-only">
                Search users, channels, videos, payments
              </label>
              <div className="relative max-w-md">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
                />
                <input
                  id="admin-search"
                  type="search"
                  placeholder="Search users, channels, videos, payments"
                  className="h-10 w-full rounded-lg border border-line bg-surface-2 pl-9 pr-3 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  readOnly
                />
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => void logout.mutateAsync().catch(() => undefined)}
              loading={logout.isPending}
              aria-label="Sign out"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-content">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
