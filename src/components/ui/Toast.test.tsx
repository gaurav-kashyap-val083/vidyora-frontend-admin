import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('sonner', () => ({
  Toaster: (props: { position?: string }) => (
    <div data-testid="toaster" data-position={props.position} />
  ),
  toast: Object.assign(vi.fn(), {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    dismiss: vi.fn(),
  }),
}));

import { toast } from 'sonner';
import { adminToast } from './adminToast';
import { AppToaster } from './AppToaster';

describe('Toast', () => {
  it('renders admin toaster with top-right position', () => {
    render(<AppToaster />);
    expect(screen.getByTestId('toaster')).toHaveAttribute('data-position', 'top-right');
  });

  it('delegates to sonner variants', () => {
    adminToast.success('Saved');
    adminToast.error('Failed', 'Try again');
    expect(toast.success).toHaveBeenCalledWith(
      'Saved',
      expect.objectContaining({ description: undefined }),
    );
    expect(toast.error).toHaveBeenCalledWith(
      'Failed',
      expect.objectContaining({ description: 'Try again' }),
    );
  });
});
