import * as PopoverPrimitive from '@radix-ui/react-popover';
import { CalendarDays } from 'lucide-react';
import { useContext, useState } from 'react';

import { cn } from '@/lib/utils/cn';
import {
  DATE_RANGE_PRESETS,
  formatRangeLabel,
  isValidRange,
  resolvePreset,
  type DateRange,
} from '@/lib/utils/dateRange';

import { Button } from './Button';
import { Input } from './Input';
import { OverlayContainer } from './overlayContainer';

export interface DateRangePickerProps {
  label?: string;
  value: DateRange;
  onChange: (range: DateRange) => void;
  /** Override "now" for deterministic previews and tests. */
  now?: Date;
  className?: string;
}

export function DateRangePicker({
  label = 'Date range',
  value,
  onChange,
  now,
  className,
}: DateRangePickerProps) {
  const container = useContext(OverlayContainer);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>(value);
  const draftValid = isValidRange(draft);

  const commit = (range: DateRange) => {
    onChange(range);
    setOpen(false);
  };

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(value);
        setOpen(next);
      }}
    >
      <PopoverPrimitive.Trigger asChild>
        <Button
          variant="secondary"
          aria-label={`${label}: ${formatRangeLabel(value, now)}`}
          className={className}
        >
          <CalendarDays aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          {formatRangeLabel(value, now)}
        </Button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          collisionPadding={8}
          aria-label={label}
          className="z-dropdown w-72 rounded-xl border border-line bg-surface p-3 shadow-pop data-[state=open]:animate-fade-in"
        >
          <ul className="grid grid-cols-2 gap-1">
            {DATE_RANGE_PRESETS.map((preset) => (
              <li key={preset.id}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn('w-full justify-start')}
                  onClick={() => commit(resolvePreset(preset.id, now))}
                >
                  {preset.label}
                </Button>
              </li>
            ))}
          </ul>
          <fieldset className="mt-3 space-y-2 border-t border-line pt-3">
            <legend className="sr-only">Custom range</legend>
            <p className="text-xs font-medium text-fg">Custom range</p>
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="From"
                type="date"
                value={draft.from}
                max={draft.to || undefined}
                onChange={(event) => setDraft({ ...draft, from: event.target.value })}
              />
              <Input
                label="To"
                type="date"
                value={draft.to}
                min={draft.from || undefined}
                onChange={(event) => setDraft({ ...draft, to: event.target.value })}
              />
            </div>
            <Button className="w-full" disabled={!draftValid} onClick={() => commit(draft)}>
              Apply range
            </Button>
          </fieldset>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
