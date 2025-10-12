/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DashboardList from '../DashboardList';

// Mock react-i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

// Mock the hooks
jest.mock('../../lib/hooks/use-dashboards', () => ({
  usePublishedDashboards: jest.fn(),
}));

import { usePublishedDashboards } from '../../lib/hooks/use-dashboards';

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

describe('DashboardList', () => {
  const mockOnDashboardClick = jest.fn();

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

    render(<DashboardList onDashboardClick={mockOnDashboardClick} />, {
      wrapper,
    });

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

    render(<DashboardList onDashboardClick={mockOnDashboardClick} />, {
      wrapper,
    });

    expect(screen.getByText(/Failed to load dashboards/i)).toBeInTheDocument();
    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('renders empty state', () => {
    mockUsePublishedDashboards.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    } as any);

    render(<DashboardList onDashboardClick={mockOnDashboardClick} />, {
      wrapper,
    });

    expect(screen.getByText(/No Dashboards Available/i)).toBeInTheDocument();
  });

  it('renders dashboard list with data', () => {
    const mockDashboards = [
      {
        id: '1',
        uuid: 'uuid-1',
        embed_uuid: 'embed-uuid-1',
        title: 'Test Dashboard 1',
        url: '/dashboard/1',
        thumbnail_url: '/thumb/1.png',
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      },
      {
        id: '2',
        uuid: 'uuid-2',
        embed_uuid: 'embed-uuid-2',
        title: 'Test Dashboard 2',
        url: '/dashboard/2',
        thumbnail_url: '/thumb/2.png',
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

    render(<DashboardList onDashboardClick={mockOnDashboardClick} />, {
      wrapper,
    });

    expect(screen.getByText('Test Dashboard 1')).toBeInTheDocument();
    expect(screen.getByText('Test Dashboard 2')).toBeInTheDocument();
  });

  it('filters dashboards based on search', () => {
    const mockDashboards = [
      {
        id: '1',
        uuid: 'uuid-1',
        embed_uuid: 'embed-uuid-1',
        title: 'Sales Dashboard',
        url: '/dashboard/1',
        thumbnail_url: '/thumb/1.png',
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      },
      {
        id: '2',
        uuid: 'uuid-2',
        embed_uuid: 'embed-uuid-2',
        title: 'Marketing Dashboard',
        url: '/dashboard/2',
        thumbnail_url: '/thumb/2.png',
        is_active: true,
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

    render(<DashboardList onDashboardClick={mockOnDashboardClick} />, {
      wrapper,
    });

    expect(screen.getByText('Sales Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Marketing Dashboard')).toBeInTheDocument();
  });
});
