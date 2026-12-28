import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  ChevronDown,
  CreditCard,
  FileText,
  Flag,
  LayoutGrid,
  LogOut,
  type LucideIcon,
  Megaphone,
  Menu,
  Moon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Settings,
  Sun,
  Tag,
  TicketPercent,
  Tv,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

import { Avatar } from '@/components/layout/Avatar';
import { Badge } from '@/components/ui/Badge';
import { useAdminLogout, useAdminMe } from '@/features/auth/useAdminAuth';
import { hasAnyStaffPermission, hasStaffPermission } from '@/lib/auth/permissions';
import { useIdleTimeout } from '@/lib/hooks/useIdleTimeout';
import { cn } from '@/lib/utils/cn';

const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const THEME_STORAGE_KEY = 'vidyora_admin_theme';
const SIDEBAR_COLLAPSED_KEY = 'vidyora_admin_sidebar_collapsed';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  permission?: string;
  anyOf?: string[];
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'OPERATE',
    items: [
      { to: '/', label: 'Overview', icon: LayoutGrid, end: true, permission: 'metrics.read' },
      { to: '/users', label: 'Users', icon: Users, permission: 'users.read' },
      { to: '/channels', label: 'Channels', icon: Tv, permission: 'channels.read' },
      { to: '/moderation', label: 'Moderation', icon: Flag, permission: 'moderation.read' },
      {
        to: '/taxonomy',
        label: 'Taxonomy',
        icon: Network,
        anyOf: ['moderation.read', 'taxonomy.write'],
      },
    ],
  },
  {
    label: 'MONEY',
    items: [
      { to: '/plans', label: 'Plans & pricing', icon: Tag, permission: 'plans.read' },
      { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
      { to: '/payments', label: 'Payments', icon: CreditCard },
      { to: '/coupons', label: 'Coupons', icon: TicketPercent },
      { to: '/reports', label: 'Reports', icon: FileText, permission: 'reports.read' },
    ],
  },
  {
    label: 'PLATFORM',
    items: [
      {
        to: '/announcements',
        label: 'Announcements',
        icon: Megaphone,
        anyOf: ['announcements.read', 'announcements.write'],
      },
      { to: '/audit-logs', label: 'Audit logs', icon: ScrollText, permission: 'audit.read' },
      { to: '/settings', label: 'Settings', icon: Settings, permission: 'settings.read' },
    ],
  },
];

function getEnvironmentLabel(): { label: string } {
  const mode = (import.meta.env.VITE_APP_ENV as string | undefined) || import.meta.env.MODE;
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  if (mode === 'production' && !host.includes('localhost') && !host.includes('127.0.0.1')) {
    return { label: 'Production' };
  }

  if (mode === 'staging') {
    return { label: 'Staging' };
  }

  return { label: 'Local' };
}

export function AdminLayout() {
  const { data: me } = useAdminMe();
  const logout = useAdminLogout();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [mobileOpen]);

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? '1' : '0');
    } catch {
      // Ignore storage failures.
    }
  }, [collapsed]);

  useIdleTimeout(() => logout.mutate(), IDLE_TIMEOUT_MS);

  const env = getEnvironmentLabel();

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-fg">
      <a
        href="#content"
        className="fixed left-2 top-2 z-50 -translate-y-[150%] rounded-lg bg-surface p-3 focus:translate-y-0 focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <div className="flex min-h-0 flex-1">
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
            'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-line bg-surface transition-all duration-200 lg:static lg:translate-x-0',
            collapsed ? 'lg:w-[70px]' : 'w-60',
            mobileOpen ? 'translate-x-0' : '-translate-x-full max-lg:invisible',
          )}
        >
          <div
            className={cn(
              'flex h-14 shrink-0 items-center border-b border-line px-4',
              collapsed && 'lg:justify-center lg:px-2',
            )}
          >
            <div className={cn(collapsed && 'lg:text-center')}>
              <p className="font-display text-lg font-bold leading-tight tracking-tight text-fg">
                {collapsed ? 'V' : 'Vidyora'}
              </p>

              {!collapsed ? (
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-fg-muted">
                  ADMIN
                </p>
              ) : null}
            </div>
          </div>

          <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
            {navGroups.map((group) => {
              const items = group.items.filter((item) => {
                if (item.anyOf) return hasAnyStaffPermission(me, item.anyOf);
                if (item.permission) return hasStaffPermission(me, item.permission);
                return true;
              });

              if (items.length === 0) return null;

              return (
                <div key={group.label}>
                  {!collapsed ? (
                    <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-fg-muted/80">
                      {group.label}
                    </p>
                  ) : null}

                  <ul className="space-y-0.5">
                    {items.map((item) => {
                      const Icon = item.icon;

                      return (
                        <li key={item.to}>
                          <NavLink
                            to={item.to}
                            end={item.end}
                            title={collapsed ? item.label : undefined}
                            onClick={() => setMobileOpen(false)}
                            className={({ isActive }) =>
                              cn(
                                'flex h-9 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors',
                                collapsed && 'lg:justify-center lg:px-2',
                                isActive
                                  ? 'bg-primary-soft text-primary'
                                  : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
                              )
                            }
                          >
                            <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                            {!collapsed ? <span className="truncate">{item.label}</span> : null}
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>

          <div className="hidden border-t border-line p-2.5 lg:flex">
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(
                'inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-fg-muted transition hover:bg-surface-2 hover:text-fg',
                collapsed && 'mx-auto',
              )}
            >
              {collapsed ? (
                <PanelLeftOpen aria-hidden="true" className="h-4 w-4" />
              ) : (
                <PanelLeftClose aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-fg-muted hover:bg-surface-2 hover:text-fg lg:hidden"
                aria-label="Open navigation"
                onClick={() => setMobileOpen(true)}
              >
                <Menu aria-hidden="true" className="h-4 w-4" />
              </button>

              <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-300">
                {env.label}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                onClick={() => setDarkMode((prev) => !prev)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted transition hover:bg-surface-2 hover:text-fg"
              >
                {darkMode ? (
                  <Sun aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <Moon aria-hidden="true" className="h-4 w-4" />
                )}
              </button>

              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-medium text-fg transition hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar name={me?.display_name ?? 'Super Admin'} size="sm" />
                    <span className="hidden max-w-[140px] truncate sm:inline">
                      {me?.display_name ?? 'Super Admin'}
                    </span>
                    <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 text-fg-muted" />
                  </button>
                </DropdownMenu.Trigger>

                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 w-56 rounded-xl border border-line bg-surface p-2 shadow-pop"
                  >
                    <div className="border-b border-line px-2 pb-2 pt-1">
                      <p className="truncate text-sm font-semibold text-fg">
                        {me?.display_name ?? 'Staff'}
                      </p>

                      {me?.roles?.length ? (
                        <div className="mt-1.5 flex flex-wrap gap-1">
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

                    <DropdownMenu.Item
                      disabled={logout.isPending}
                      onSelect={() => void logout.mutateAsync().catch(() => undefined)}
                      className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-danger-600 outline-none hover:bg-danger-50 focus:bg-danger-50"
                    >
                      <LogOut aria-hidden="true" className="h-4 w-4" />
                      <span>Sign out</span>
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>
          </header>

          <main id="content" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-content">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
