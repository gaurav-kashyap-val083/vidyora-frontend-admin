import {
  FileBarChart,
  FolderTree,
  Flag,
  LayoutDashboard,
  Megaphone,
  ScrollText,
  Settings,
  Tags,
  TicketPercent,
  Tv,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

import { hasAnyRole, hasMinRole, type AdminRole } from '@/lib/roles';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Lowest role (support < moderator < finance < super_admin) that can open this destination. */
  minRole: AdminRole;
  /**
   * Explicit allow-list from the role/screen matrix (04-screens/admin-panel.md). When present it
   * replaces the rank check, because finance outranks moderator but is not allowed on moderation.
   */
  roles?: readonly AdminRole[];
  screen?: string;
  description: string;
  end?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

// Destinations S-33..S-45 (04-screens/admin-panel.md). The server remains the authority.
export const NAV_ITEMS: NavItem[] = [
  {
    to: '/',
    label: 'Overview',
    icon: LayoutDashboard,
    minRole: 'support',
    roles: ['support', 'moderator', 'finance', 'super_admin'],
    screen: 'S-33',
    description: 'Platform-wide KPIs and operational health.',
    end: true,
  },
  {
    to: '/users',
    label: 'Users',
    icon: Users,
    minRole: 'support',
    roles: ['support', 'moderator', 'super_admin'],
    screen: 'S-34',
    description: 'Find and manage any user.',
  },
  {
    to: '/channels',
    label: 'Channels',
    icon: Tv,
    minRole: 'moderator',
    roles: ['moderator', 'super_admin'],
    screen: 'S-36',
    description: 'Manage channels, verification and plan overrides.',
  },
  {
    to: '/moderation',
    label: 'Moderation',
    icon: Flag,
    minRole: 'moderator',
    roles: ['moderator', 'super_admin'],
    screen: 'S-37',
    description: 'Review reported videos, comments, channels and users.',
  },
  {
    to: '/taxonomy',
    label: 'Taxonomy',
    icon: FolderTree,
    minRole: 'moderator',
    roles: ['moderator', 'super_admin'],
    screen: 'S-41',
    description: 'Categories, tags and reserved handles.',
  },
  {
    to: '/plans',
    label: 'Plans & pricing',
    icon: Tags,
    minRole: 'finance',
    screen: 'S-38',
    description: 'Creator plans, prices and feature limits.',
  },
  {
    to: '/payments',
    label: 'Payments & refunds',
    icon: Wallet,
    minRole: 'finance',
    screen: 'S-39',
    description: 'Monitor money movement and handle refunds.',
  },
  {
    to: '/coupons',
    label: 'Coupons',
    icon: TicketPercent,
    minRole: 'finance',
    screen: 'S-40',
    description: 'Create and track discount codes.',
  },
  {
    to: '/reports',
    label: 'Reports',
    icon: FileBarChart,
    minRole: 'finance',
    screen: 'S-45',
    description: 'Business reporting and exports.',
  },
  {
    to: '/announcements',
    label: 'Announcements',
    icon: Megaphone,
    minRole: 'moderator',
    roles: ['moderator', 'super_admin'],
    screen: 'S-44',
    description: 'Communicate with segments of users.',
  },
  {
    to: '/audit-logs',
    label: 'Audit log',
    icon: ScrollText,
    minRole: 'super_admin',
    roles: ['super_admin'],
    screen: 'S-42',
    description: 'Immutable record of admin and sensitive actions.',
  },
  {
    to: '/settings',
    label: 'Settings',
    icon: Settings,
    minRole: 'super_admin',
    roles: ['super_admin'],
    screen: 'S-43',
    description: 'Platform-wide behaviour without deployments.',
  },
];

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Operate',
    items: NAV_ITEMS.filter((i) =>
      ['/', '/users', '/channels', '/moderation', '/taxonomy'].includes(i.to),
    ),
  },
  {
    label: 'Money',
    items: NAV_ITEMS.filter((i) => ['/plans', '/payments', '/coupons', '/reports'].includes(i.to)),
  },
  {
    label: 'Platform',
    items: NAV_ITEMS.filter((i) => ['/announcements', '/audit-logs', '/settings'].includes(i.to)),
  },
];

/** Role/screen matrix check used by the sidebar and route guards. An unknown role is support. */
export function canAccessNavItem(item: NavItem, role: AdminRole | null | undefined): boolean {
  const effective: AdminRole = role ?? 'support';
  return item.roles ? hasAnyRole(effective, item.roles) : hasMinRole(effective, item.minRole);
}
