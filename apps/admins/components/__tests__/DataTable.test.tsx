import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DataTable } from '../DataTable';
import type { ColumnDef } from '@tanstack/react-table';

type Row = { id: string; name: string; age: number };

const data: Row[] = [
  { id: '1', name: 'B', age: 30 },
  { id: '2', name: 'A', age: 25 },
];

const columns: ColumnDef<Row>[] = [
  { accessorKey: 'name', header: 'Name' }, // sortable (default)
  { accessorKey: 'age', header: 'Age', enableSorting: false }, // not sortable
];

describe('DataTable', () => {
  it('renders rows and covers sortable and non-sortable header clicks', () => {
    render(<DataTable data={data as any} columns={columns as any} />);

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Age')).toBeInTheDocument();
    expect(screen.getByText('B')).toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();

    // Click sortable header (should toggle sorting asc)
    fireEvent.click(screen.getByText('Name'));
    // Click sortable header again (should toggle sorting desc)
    fireEvent.click(screen.getByText('Name'));

    // Click non-sortable header (should not toggle)
    fireEvent.click(screen.getByText('Age'));
  });
});
