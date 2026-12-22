import type { BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import { NAV_ITEMS } from '@/config/nav';

export function buildBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const trail: BreadcrumbItem[] = [{ label: 'Admin', to: '/' }];
  const [first, ...rest] = pathname.split('/').filter(Boolean);
  if (!first) return [{ label: 'Admin' }, { label: 'Overview' }];
  const match = NAV_ITEMS.find((item) => item.to === `/${first}`);
  trail.push({ label: match?.label ?? first, to: rest.length > 0 ? `/${first}` : undefined });
  rest.forEach((segment, index) => {
    trail.push({
      label: segment,
      to:
        index < rest.length - 1 ? `/${[first, ...rest.slice(0, index + 1)].join('/')}` : undefined,
    });
  });
  return trail;
}
