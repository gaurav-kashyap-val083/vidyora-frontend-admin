import { useEffect, useState } from 'react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { TableCell, TableRow } from '@/components/ui/Table';
import type { AdminCategory } from '@/lib/api/endpoints/adminPanel';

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
      <TableCell>
        <Input
          label={`Name of ${category.slug}`}
          hideLabel
          maxLength={60}
          disabled={!canWrite}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="text-xs text-fg-muted">{category.slug}</div>
      </TableCell>
      <TableCell>
        <Input
          label={`Position of ${category.slug}`}
          hideLabel
          type="number"
          min={0}
          containerClassName="w-20"
          disabled={!canWrite}
          value={position}
          onChange={(event) => setPosition(event.target.value)}
        />
      </TableCell>
      <TableCell>
        <Badge variant={category.is_active ? 'success' : 'neutral'}>
          {category.is_active ? 'Active' : 'Inactive'}
        </Badge>
      </TableCell>
      <TableCell className="space-x-2 whitespace-nowrap">
        {canWrite ? (
          <>
            <Button
              size="sm"
              disabled={!dirty || !name.trim() || !positionValid || pending}
              onClick={() => onSave({ name: name.trim(), position: positionValue })}
            >
              Save
            </Button>
            <Button size="sm" variant="secondary" disabled={pending} onClick={onToggle}>
              {category.is_active ? 'Deactivate' : 'Activate'}
            </Button>
          </>
        ) : null}
      </TableCell>
    </TableRow>
  );
}
