/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AvailableDashboards from '../AvailableDashboards';

// Mock the hooks
jest.mock('../../lib/hooks/use-available-dashboards', () => ({
  useAvailableDashboards: jest.fn(),
  usePublishDashboard: jest.fn(),
}));

import {
  useAvailableDashboards,
  usePublishDashboard,
} from '../../lib/hooks/use-available-dashboards';

const mockUseAvailableDashboards =
  useAvailableDashboards as jest.MockedFunction<typeof useAvailableDashboards>;
const mockUsePublishDashboard = usePublishDashboard as jest.MockedFunction<
  typeof usePublishDashboard
>;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('AvailableDashboards', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUsePublishDashboard.mockReturnValue({
      mutateAsync: jest.fn(),
      isPending: false,
    } as any);
  });

  it('renders loading state', () => {
    mockUseAvailableDashboards.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
      refetch: jest.fn(),
    } as any);

    render(<AvailableDashboards />, { wrapper });

    // Check for loading skeletons
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders error state', () => {
    mockUseAvailableDashboards.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Failed to load'),
      refetch: jest.fn(),
    } as any);

    render(<AvailableDashboards />, { wrapper });

    expect(
      screen.getByText(/Failed to load available dashboards/i)
    ).toBeInTheDocument();
  });

  it('renders empty state', () => {
    mockUseAvailableDashboards.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    } as any);

    render(<AvailableDashboards />, { wrapper });

    expect(screen.getByText(/No Available Dashboards/i)).toBeInTheDocument();
  });

  it('renders dashboard list', () => {
    const mockDashboards = [
      {
        id: 1,
        uuid: 'uuid-1',
        dashboard_title: 'Available Dashboard 1',
        url: '/superset/dashboard/1',
        thumbnail_url: '/thumbnail/1.png',
        published: true,
        status: 'draft',
        owners: [],
        created_on_delta_humanized: '1 day ago',
        changed_on_delta_humanized: '1 hour ago',
      },
    ];

    mockUseAvailableDashboards.mockReturnValue({
      data: mockDashboards,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    } as any);

    render(<AvailableDashboards />, { wrapper });

    expect(screen.getByText('Available Dashboard 1')).toBeInTheDocument();
  });
});
