import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from './Badge';

describe('Badge', () => {
  it('renders content', () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('applies variant styles', () => {
    render(<Badge variant="danger">Suspended</Badge>);
    expect(screen.getByText('Suspended').className).toContain('text-danger-700');
  });
});
