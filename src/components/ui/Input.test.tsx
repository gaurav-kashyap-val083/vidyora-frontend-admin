import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Input } from './Input';

describe('Input', () => {
  it('associates label and input', () => {
    render(<Input label="Email" name="email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('shows error with aria-invalid and alert message', () => {
    render(<Input label="Email" error="Email is required" />);
    const input = screen.getByLabelText('Email');
    const alert = screen.getByRole('alert');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(alert).toHaveTextContent('Email is required');
    expect(input).toHaveAttribute('aria-describedby', alert.id);
  });

  it('shows hint when no error', () => {
    render(<Input label="Code" hint="6 digits" />);
    expect(screen.getByText('6 digits')).toBeInTheDocument();
    expect(screen.getByLabelText('Code')).not.toHaveAttribute('aria-invalid');
  });
});
