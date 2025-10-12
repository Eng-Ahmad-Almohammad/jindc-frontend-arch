/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { render, screen } from '@testing-library/react';
import DashboardViewer from '../DashboardViewer';

// Mock SupersetDashboard component
jest.mock('../SupersetDashboard', () => {
  return function MockSupersetDashboard({ embedId }: { embedId: string }) {
    return <div data-testid="superset-dashboard">Dashboard: {embedId}</div>;
  };
});

// Mock the useGuestToken hook
jest.mock('../../lib/hooks/use-dashboards', () => ({
  useGuestToken: jest.fn(),
}));

import { useGuestToken } from '../../lib/hooks/use-dashboards';

const mockUseGuestToken = useGuestToken as jest.MockedFunction<
  typeof useGuestToken
>;

describe('DashboardViewer', () => {
  const mockDashboard = {
    id: '1',
    uuid: 'test-uuid',
    embed_uuid: 'test-embed-uuid',
    title: 'Test Dashboard',
    url: '/dashboard/test',
    thumbnail_url: '/thumb.png',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    superset_id: 'superset-123',
  };

  const mockOnBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state while fetching guest token', () => {
    mockUseGuestToken.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
      refetch: jest.fn(),
    } as any);

    render(<DashboardViewer dashboard={mockDashboard} onBack={mockOnBack} />);

    expect(screen.getByText(/Loading dashboard/i)).toBeInTheDocument();
  });

  it('renders error state when guest token fails', () => {
    mockUseGuestToken.mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error('Failed to fetch token'),
      refetch: jest.fn(),
    } as any);

    render(<DashboardViewer dashboard={mockDashboard} onBack={mockOnBack} />);

    expect(screen.getByText(/Failed to load dashboard/i)).toBeInTheDocument();
  });

  it('renders dashboard when guest token is available', () => {
    mockUseGuestToken.mockReturnValue({
      data: { token: 'mock-token' },
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    } as any);

    render(<DashboardViewer dashboard={mockDashboard} onBack={mockOnBack} />);

    expect(screen.getByText('Test Dashboard')).toBeInTheDocument();
  });

  it('displays back button', () => {
    mockUseGuestToken.mockReturnValue({
      data: { token: 'mock-token' },
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    } as any);

    render(<DashboardViewer dashboard={mockDashboard} onBack={mockOnBack} />);

    expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
  });
});
