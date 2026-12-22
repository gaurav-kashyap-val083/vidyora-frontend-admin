import { NavLink } from 'react-router-dom';

import { Tooltip } from '@/components/ui/Tooltip';
import { canAccessNavItem, NAV_GROUPS } from '@/config/nav';
import type { AdminRole } from '@/lib/roles';
import { cn } from '@/lib/utils/cn';

export interface SidebarNavProps {
  role: AdminRole | null;
  collapsed?: boolean;
  onNavigate?: () => void;
}

/** Items above the admin's role are not rendered; routes are guarded separately by RoleGuard. */
export function SidebarNav({ role, collapsed, onNavigate }: SidebarNavProps) {
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => canAccessNavItem(item, role)),
  })).filter((group) => group.items.length > 0);

  return (
    <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-4">
      {groups.map((group) => (
        <div key={group.label} className="mb-4 last:mb-0">
          <p
            className={cn(
              'mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-fg-muted',
              collapsed && 'sr-only',
            )}
          >
            {group.label}
          </p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const link = (
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  aria-label={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                      collapsed && 'justify-center px-0',
                      isActive
                        ? 'bg-primary-soft text-primary'
                        : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
                    )
                  }
                >
                  <Icon aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                  <span className={cn(collapsed && 'sr-only')}>{item.label}</span>
                </NavLink>
              );
              return (
                <li key={item.to}>
                  {collapsed ? (
                    <Tooltip label={item.label} side="right">
                      {link}
                    </Tooltip>
                  ) : (
                    link
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
