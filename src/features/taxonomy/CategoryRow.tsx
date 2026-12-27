import { ArrowDown, ArrowUp, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { TableCell, TableRow } from '@/components/ui/Table';
import type { AdminCategory } from '@/lib/api/endpoints/adminPanel';

const DOT_PALETTE = [
  '#5B21B6',
  '#EA580C',
  '#0D9488',
  '#2563EB',
  '#DB2777',
  '#D97706',
  '#16A34A',
  '#0284C7',
];

function dotColorFor(category: AdminCategory): string {
  if (category.color) return category.color;
  return DOT_PALETTE[Math.abs(category.position) % DOT_PALETTE.length];
}

export function CategoryRow({
  category,
  canWrite,
  pending,
  onSave,
  onToggle,
}: {
  category: AdminCategory;
  canWrite: boolean;
  pending: boolean;
  onSave: (changes: { name: string; position: number }) => void;
  onToggle: () => void;
}) {
  const [name, setName] = useState(category.name);
  const [position, setPosition] = useState(String(category.position));
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(category.name);
    setPosition(String(category.position));
  }, [category.id, category.name, category.position]);

  const positionValue = Number(position);
  const positionValid =
    position.trim() !== '' && Number.isFinite(positionValue) && positionValue >= 0;
  const dirty = name !== category.name || position !== String(category.position);

  return (
    <TableRow>
      <TableCell className="w-full">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: dotColorFor(category) }}
          />
          <div className="min-w-0 flex-1">
            <input
              ref={nameInputRef}
              aria-label={`Name of ${category.slug}`}
              maxLength={60}
              disabled={!canWrite}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full max-w-xs rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-medium text-fg transition hover:border-line focus:border-primary focus:bg-surface focus:outline-none disabled:cursor-default"
            />
            <div className="px-1 font-mono text-xs text-fg-muted">{category.slug}</div>
          </div>
        </div>
      </TableCell>

      <TableCell className="whitespace-nowrap">
        <div className="flex items-center justify-end gap-3">
          <span className="text-xs font-medium text-fg-muted">
            {category.is_active ? 'Active' : 'Inactive'}
          </span>
          <Switch
            aria-label={
              category.is_active ? `Deactivate ${category.name}` : `Activate ${category.name}`
            }
            checked={category.is_active}
            disabled={!canWrite || pending}
            onCheckedChange={onToggle}
          />
        </div>
      </TableCell>

      <TableCell className="whitespace-nowrap">
        {canWrite ? (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              aria-label={`Move ${category.name} up`}
              disabled={pending || category.position <= 0}
              onClick={() =>
                onSave({ name: name.trim(), position: Math.max(0, positionValue - 1) })
              }
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-fg-muted transition hover:bg-surface-2 hover:text-fg disabled:opacity-40"
            >
              <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Move ${category.name} down`}
              disabled={pending}
              onClick={() => onSave({ name: name.trim(), position: positionValue + 1 })}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-fg-muted transition hover:bg-surface-2 hover:text-fg disabled:opacity-40"
            >
              <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Edit ${category.name}`}
              onClick={() => nameInputRef.current?.focus()}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-fg-muted transition hover:bg-surface-2 hover:text-fg"
            >
              <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
            <Button
              size="sm"
              variant={dirty ? 'primary' : 'secondary'}
              disabled={!dirty || !name.trim() || !positionValid || pending}
              onClick={() => onSave({ name: name.trim(), position: positionValue })}
            >
              Save
            </Button>
          </div>
        ) : null}
      </TableCell>
    </TableRow>
  );
}
