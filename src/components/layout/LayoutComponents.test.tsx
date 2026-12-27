import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PaginationBar } from '@/components/layout/PaginationBar';
import { StatusBadge } from '@/components/layout/StatusBadge';
import { UnderlineTabs } from '@/components/layout/UnderlineTabs';

describe('Layout components', () => {
  it('renders PaginationBar range and active page state', () => {
    const onPageChange = vi.fn();
    render(
      <PaginationBar
        meta={{ page: 1, page_size: 20, total: 3, total_pages: 1 }}
        onPageChange={onPageChange}
        alwaysShow
      />,
    );

    expect(screen.getByText('Showing 1–3 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  });

  it('switches UnderlineTabs on click', () => {
    const onChange = vi.fn();
    render(
      <UnderlineTabs
        value="plans"
        onChange={onChange}
        tabs={[
          { id: 'plans', label: 'Plans' },
          { id: 'matrix', label: 'Feature matrix' },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Feature matrix' }));
    expect(onChange).toHaveBeenCalledWith('matrix');
  });

  it('formats StatusBadge labels cleanly', () => {
    render(<StatusBadge status="unverified" />);
    expect(screen.getByText('Unverified')).toBeInTheDocument();
  });
});
