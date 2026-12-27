import { cn } from '@/lib/utils/cn';
import { getInitials } from '@/lib/utils/format';

const PALETTES = [
  'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
];

function hashIndex(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % PALETTES.length;
}

export function Avatar({
  name,
  fallback = 'SA',
  size = 'md',
  className,
}: {
  name?: string | null;
  fallback?: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const initials = getInitials(name, fallback);
  const tone = PALETTES[hashIndex(name ?? fallback)];

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold',
        size === 'sm' ? 'h-7 w-7 text-[11px]' : 'h-8 w-8 text-xs',
        tone,
        className,
      )}
    >
      {initials}
    </span>
  );
}
