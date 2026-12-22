import { ChevronDown, LogOut } from 'lucide-react';

import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { ADMIN_ROLE_LABEL, type AdminRole } from '@/lib/roles';

export interface UserMenuProps {
  name: string;
  role: AdminRole | null;
  onSignOut: () => void;
}

export function UserMenu({ name, role, onSignOut }: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Account menu for ${name}`}
          className="inline-flex h-9 items-center gap-2 rounded-lg px-1.5 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas max-sm:min-h-11"
        >
          <Avatar alt={name} name={name} size="sm" />
          <span className="hidden max-w-32 truncate text-sm font-medium text-fg md:inline">
            {name}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="hidden h-4 w-4 text-fg-muted md:block"
            strokeWidth={1.75}
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>
          <p className="truncate text-sm font-semibold text-fg">{name}</p>
          <Badge variant="primary" className="mt-1">
            {role ? ADMIN_ROLE_LABEL[role] : 'Staff'}
          </Badge>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onSignOut}>
          <LogOut aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
