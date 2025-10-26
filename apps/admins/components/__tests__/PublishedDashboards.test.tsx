/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import PublishedDashboards from '../PublishedDashboards';

// Mock the hook
jest.mock('../../lib/hooks/use-published-dashboards', () => ({
  usePublishedDashboards: jest.fn(),
}));

import { usePublishedDashboards } from '../../lib/hooks/use-published-dashboards';

const mockUsePublishedDashboards =
  usePublishedDashboards as jest.MockedFunction<typeof usePublishedDashboards>;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('PublishedDashboards', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state', () => {
    mockUsePublishedDashboards.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
      refetch: jest.fn(),
    } as any);

    render(<PublishedDashboards />, { wrapper });

    // Check for loading skeletons
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders error state', () => {
    mockUsePublishedDashboards.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Failed to load'),
      refetch: jest.fn(),
    } as any);

    render(<PublishedDashboards />, { wrapper });

    expect(
      screen.getByText(/Failed to load published dashboards/i)
    ).toBeInTheDocument();
  });

  it('renders empty state', () => {
    mockUsePublishedDashboards.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    } as any);

    render(<PublishedDashboards />, { wrapper });

    // Use getAllByText since the text appears in both h3 and p tags
    const elements = screen.getAllByText(/No Published Dashboards/i);
    expect(elements.length).toBeGreaterThan(0);
  });

  it('renders dashboard list', () => {
    const mockDashboards = [
      {
        id: '1',
        uuid: 'uuid-1',
        embed_uuid: 'embed-uuid-1',
        title: 'Test Dashboard 1',
        url: '/superset/dashboard/1',
        thumbnail_url: '/thumbnail/1.png',
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      },
      {
        id: '2',
        uuid: 'uuid-2',
        embed_uuid: 'embed-uuid-2',
        title: 'Test Dashboard 2',
        url: '/superset/dashboard/2',
        thumbnail_url: '/thumbnail/2.png',
        is_active: false,
        created_at: '2024-01-02T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z',
      },
    ];

    mockUsePublishedDashboards.mockReturnValue({
      data: mockDashboards,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    } as any);

    render(<PublishedDashboards />, { wrapper });

    expect(screen.getByText('Test Dashboard 1')).toBeInTheDocument();
    expect(screen.getByText('Test Dashboard 2')).toBeInTheDocument();
  });
});
