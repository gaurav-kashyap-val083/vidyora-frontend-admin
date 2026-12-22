import { Select, type SelectOption } from '@/components/ui/Select';
import { cn } from '@/lib/utils/cn';

const ALL = '__all__';

export interface FilterSelectProps {
  label: string;
  /** Empty string means "no filter". */
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  allLabel?: string;
  className?: string;
}

/** Select for list filters. Radix Select cannot hold an empty value, so "all" is a sentinel. */
export function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel = 'All',
  className,
}: FilterSelectProps) {
  return (
    <Select
      label={label}
      value={value === '' ? ALL : value}
      onValueChange={(next) => onChange(next === ALL ? '' : next)}
      options={[{ value: ALL, label: allLabel }, ...options]}
      className={cn('w-40', className)}
    />
  );
}
