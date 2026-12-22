import { Check, ChevronDown, Loader2 } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils/cn';

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  label: string;
  options: ComboboxOption[];
  value?: string | null;
  onValueChange: (value: string | null) => void;
  placeholder?: string;
  /** Server-side search: called on every query change; local filtering is then skipped. */
  onQueryChange?: (query: string) => void;
  loading?: boolean;
  emptyText?: string;
  error?: string;
  hint?: string;
  hideLabel?: boolean;
  disabled?: boolean;
  className?: string;
}

export function Combobox({
  label,
  options,
  value,
  onValueChange,
  placeholder = 'Search…',
  onQueryChange,
  loading,
  emptyText = 'No matches found.',
  error,
  hint,
  hideLabel,
  disabled,
  className,
}: ComboboxProps) {
  const baseId = useId();
  const inputId = `${baseId}-input`;
  const listId = `${baseId}-list`;
  const messageId = `${baseId}-message`;
  const selected = options.find((option) => option.value === value) ?? null;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(() => {
    if (onQueryChange || !query.trim()) return options;
    const needle = query.trim().toLowerCase();
    return options.filter((option) => option.label.toLowerCase().includes(needle));
  }, [onQueryChange, options, query]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const choose = (option: ComboboxOption | undefined) => {
    if (!option || option.disabled) return;
    onValueChange(option.value);
    setQuery('');
    onQueryChange?.('');
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, Math.max(visible.length - 1, 0)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      choose(visible[active]);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  };

  const message = error ?? hint;
  const activeId = open && visible[active] ? `${baseId}-option-${active}` : undefined;

  return (
    <div className={cn('space-y-1', className)}>
      <label
        htmlFor={inputId}
        className={cn('block text-xs font-medium text-fg', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      <div ref={wrapperRef} className="relative">
        <input
          id={inputId}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          autoComplete="off"
          disabled={disabled}
          placeholder={selected ? selected.label : placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
            onQueryChange?.(event.target.value);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={cn(
            'block h-9 w-full rounded-lg border border-line bg-surface pl-3 pr-9 text-sm text-fg shadow-xs transition-colors duration-fast placeholder:text-fg-muted focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 max-sm:min-h-11',
            selected && !query && 'placeholder:text-fg',
            error && 'border-danger-600 focus-visible:ring-danger-500',
          )}
        />
        {loading ? (
          <Loader2
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 animate-spin text-fg-muted"
            strokeWidth={1.75}
          />
        ) : (
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-fg-muted"
            strokeWidth={1.75}
          />
        )}
        {open ? (
          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            className="absolute z-dropdown mt-1.5 max-h-72 w-full overflow-auto rounded-xl border border-line bg-surface p-1 shadow-pop"
          >
            {visible.length === 0 ? (
              <li role="presentation" className="px-2 py-2 text-sm text-fg-muted">
                {loading ? 'Searching…' : emptyText}
              </li>
            ) : (
              visible.map((option, index) => (
                <li
                  key={option.value}
                  id={`${baseId}-option-${index}`}
                  role="option"
                  aria-selected={option.value === value}
                  aria-disabled={option.disabled || undefined}
                  onPointerEnter={() => setActive(index)}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                  className={cn(
                    'flex h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-fg max-sm:min-h-11',
                    index === active && 'bg-surface-2',
                    option.disabled && 'cursor-not-allowed opacity-50',
                  )}
                >
                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                    {option.value === value ? (
                      <Check
                        aria-hidden="true"
                        className="h-4 w-4 text-primary"
                        strokeWidth={1.75}
                      />
                    ) : null}
                  </span>
                  <span className="truncate">{option.label}</span>
                </li>
              ))
            )}
          </ul>
        ) : null}
      </div>
      {message ? (
        <p
          id={messageId}
          className={cn(
            'text-xs leading-4',
            error ? 'text-danger-600 dark:text-danger-100' : 'text-fg-muted',
          )}
          role={error ? 'alert' : undefined}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
