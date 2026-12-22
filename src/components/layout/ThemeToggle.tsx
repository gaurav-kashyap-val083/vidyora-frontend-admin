import { Moon, Sun } from 'lucide-react';

import { IconButton } from '@/components/ui/IconButton';

export function ThemeToggle({ isDark, onToggle }: { isDark: boolean; onToggle: () => void }) {
  return (
    <IconButton
      label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={onToggle}
      icon={
        isDark ? (
          <Sun aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
        ) : (
          <Moon aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
        )
      }
    />
  );
}
