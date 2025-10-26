import React from 'react';
import { render, screen } from '@testing-library/react';
import { DataTable } from '../DataTable';
import type { ColumnDef } from '@tanstack/react-table';
import type { PublishedDashboard } from '@/lib/types/dashboard';

const data: PublishedDashboard[] = [
  {
    id: '1',
    uuid: 'uuid-1',
    superset_id: 'superset-1',
    embed_uuid: 'embed-1',
    title: 'Dashboard 1',
    url: '/dashboard/1',
    thumbnail_url: '/thumb1.png',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    uuid: 'uuid-2',
    superset_id: 'superset-2',
    embed_uuid: 'embed-2',
    title: 'Dashboard 2',
    url: '/dashboard/2',
    thumbnail_url: '/thumb2.png',
    is_active: true,
    created_at: '2024-01-02T00:00:00Z',
    updated_at: '2024-01-02T00:00:00Z',
  },
];

const columns: ColumnDef<PublishedDashboard>[] = [
  { accessorKey: 'title', header: 'Title' },
  { accessorKey: 'is_active', header: 'Active' },
];

describe('DataTable', () => {
  it('renders table with data', () => {
    render(<DataTable data={data} columns={columns} />);

    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Dashboard 1')).toBeInTheDocument();
    expect(screen.getByText('Dashboard 2')).toBeInTheDocument();
  });

  it('renders empty table', () => {
    render(<DataTable data={[]} columns={columns} />);

    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });
});
