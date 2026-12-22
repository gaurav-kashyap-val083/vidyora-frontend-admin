import { Search, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import { cn } from '@/lib/utils/cn';

export interface SearchInputProps {
  label?: string;
  placeholder?: string;
  defaultValue?: string;
  /** Fires after the admin stops typing, never on mount. */
  onSearch: (query: string) => void;
  debounceMs?: number;
  className?: string;
}

export function SearchInput({
  label = 'Search',
  placeholder = 'Search…',
  defaultValue = '',
  onSearch,
  debounceMs = 300,
  className,
}: SearchInputProps) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const lastSent = useRef(defaultValue);
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    if (value === lastSent.current) return;
    const timer = window.setTimeout(() => {
      lastSent.current = value;
      onSearchRef.current(value.trim());
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [value, debounceMs]);

  const clear = () => {
    setValue('');
    lastSent.current = '';
    onSearchRef.current('');
  };

  return (
    <div role="search" className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-fg-muted"
        strokeWidth={1.75}
      />
      <input
        id={id}
        type="search"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            lastSent.current = value;
            onSearchRef.current(value.trim());
          }
        }}
        className="block h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-9 text-sm text-fg shadow-xs placeholder:text-fg-muted focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas max-sm:min-h-11 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={clear}
          className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-fg-muted hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
        </button>
      ) : null}
    </div>
  );
}
