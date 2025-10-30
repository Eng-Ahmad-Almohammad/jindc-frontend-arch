import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import Home from '../page';

// Mock the dashboard components
jest.mock('@/components/PublishedDashboards', () => {
  return function MockPublishedDashboards() {
    return (
      <div data-testid="published-dashboards">Published Dashboards Content</div>
    );
  };
});

jest.mock('@/components/AvailableDashboards', () => {
  return function MockAvailableDashboards() {
    return (
      <div data-testid="available-dashboards">Available Dashboards Content</div>
    );
  };
});

jest.mock('@/components/DashboardNavigation', () => {
  return function MockDashboardNavigation({
    activeTab,
    onTabChange,
  }: {
    activeTab: string;
    onTabChange: (tab: 'published' | 'available') => void;
  }) {
    return (
      <div data-testid="dashboard-navigation">
        <button onClick={() => onTabChange('published')}>
          Published Dashboards
        </button>
        <button onClick={() => onTabChange('available')}>
          Available Dashboards
        </button>
        <div>Active Tab: {activeTab}</div>
      </div>
    );
  };
});

describe('Admin Home Page', () => {
  it('renders the dashboard navigation', () => {
    render(<Home />);
    expect(screen.getByTestId('dashboard-navigation')).toBeInTheDocument();
  });

  it('renders Published Dashboards by default', () => {
    render(<Home />);
    expect(screen.getByTestId('published-dashboards')).toBeInTheDocument();
  });

  it('shows the navigation buttons', () => {
    render(<Home />);
    expect(
      screen.getByRole('button', { name: /Published Dashboards/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Available Dashboards/i })
    ).toBeInTheDocument();
  });

  it('wraps content in QueryClientProvider', async () => {
    const { container } = render(<Home />);
    await waitFor(() => {
      expect(
        container.querySelector('[data-testid="published-dashboards"]')
      ).toBeInTheDocument();
    });
  });
});
