import { Badge } from '@/components/ui/Badge';
import type { AppEnvironment } from '@/config/env';

const LABEL: Record<AppEnvironment, string> = {
  production: 'Production',
  staging: 'Staging',
  development: 'Development',
  local: 'Local',
};

export function EnvironmentBadge({ environment }: { environment: AppEnvironment }) {
  return (
    <Badge variant={environment === 'production' ? 'danger' : 'accent'}>{LABEL[environment]}</Badge>
  );
}
