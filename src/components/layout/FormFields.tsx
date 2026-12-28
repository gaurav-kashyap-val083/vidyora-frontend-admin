import { useId, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/utils/cn';

const FIELD_CLASS =
  'block w-full rounded-md border border-line bg-surface px-2.5 text-sm text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-60';

export function SelectField({
  label,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId();
  return (
    <div className={cn('space-y-1', className)}>
      <label htmlFor={id} className="block text-xs font-medium text-fg">
        {label}
      </label>
      <select id={id} className={cn(FIELD_CLASS, 'h-9')} {...props}>
        {children}
      </select>
    </div>
  );
}

export function TextAreaField({
  label,
  className,
  fieldClassName,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; fieldClassName?: string }) {
  const id = useId();
  return (
    <div className={cn('space-y-1', className)}>
      <label htmlFor={id} className="block text-xs font-medium text-fg">
        {label}
      </label>
      <textarea id={id} className={cn(FIELD_CLASS, 'py-2', fieldClassName)} rows={4} {...props} />
    </div>
  );
}
