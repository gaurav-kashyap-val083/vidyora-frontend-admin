import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CategoryRow } from '@/features/taxonomy/CategoryRow';
import type { AdminCategory } from '@/lib/api/endpoints/adminPanel';

const category: AdminCategory = {
  id: '11111111-1111-1111-1111-111111111111',
  slug: 'science',
  name: 'Science',
  position: 1,
  is_active: true,
};

describe('CategoryRow', () => {
  it('calls onSave with trimmed name and numeric position', () => {
    const onSave = vi.fn();
    render(
      <table>
        <tbody>
          <CategoryRow
            category={category}
            canWrite
            pending={false}
            onSave={onSave}
            onToggle={vi.fn()}
          />
        </tbody>
      </table>,
    );

    fireEvent.change(screen.getByLabelText(/Name of science/i), { target: { value: 'Sciences' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledWith({ name: 'Sciences', position: 1 });
  });
});
