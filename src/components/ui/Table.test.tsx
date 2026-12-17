import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from './Table';

describe('Table', () => {
  it('renders table semantics and content', () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ada</TableCell>
            <TableCell>Active</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Ada' })).toBeInTheDocument();
  });

  it('renders empty state', () => {
    render(
      <Table>
        <TableBody>
          <TableEmpty colSpan={2} title="No users" description="Try a different filter." />
        </TableBody>
      </Table>,
    );

    expect(screen.getByText('No users')).toBeInTheDocument();
    expect(screen.getByText('Try a different filter.')).toBeInTheDocument();
  });
});
