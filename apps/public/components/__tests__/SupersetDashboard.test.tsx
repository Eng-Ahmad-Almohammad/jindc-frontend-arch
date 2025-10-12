import React from 'react';
import { render } from '@testing-library/react';
import SupersetDashboard from '../SupersetDashboard';

// Mock embedDashboard from @superset-ui/embedded-sdk
jest.mock('@superset-ui/embedded-sdk', () => ({
  embedDashboard: jest.fn(() => Promise.resolve()),
}));

// Mock fetch globally
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ token: 'mock-token' }),
  })
) as jest.Mock;

describe('SupersetDashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock getElementById
    document.getElementById = jest.fn((id) => {
      if (id === 'my-superset-container') {
        const div = document.createElement('div');
        div.id = id;
        return div;
      }
      return null;
    });
  });

  it('renders container div', () => {
    const { container } = render(<SupersetDashboard />);

    const dashboardDiv = container.querySelector('#my-superset-container');
    expect(dashboardDiv).toBeInTheDocument();
  });

  it('renders with correct styles', () => {
    const { container } = render(<SupersetDashboard />);

    const dashboardDiv = container.querySelector('#my-superset-container');
    expect(dashboardDiv).toHaveStyle({
      width: '100%',
      height: '100vh',
      minHeight: '100vh',
    });
  });

  it('has correct className', () => {
    const { container } = render(<SupersetDashboard />);

    const dashboardDiv = container.querySelector('#my-superset-container');
    expect(dashboardDiv).toHaveClass('w-full', 'h-full');
  });
});
