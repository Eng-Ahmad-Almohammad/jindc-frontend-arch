import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import DashboardNavigation from '../DashboardNavigation';

describe('DashboardNavigation', () => {
  it('renders navigation buttons', () => {
    const mockOnTabChange = jest.fn();

    render(
      <DashboardNavigation
        activeTab="published"
        onTabChange={mockOnTabChange}
      />
    );

    expect(screen.getByText(/Published Dashboards/i)).toBeInTheDocument();
    expect(screen.getByText(/Available Dashboards/i)).toBeInTheDocument();
  });

  it('calls onTabChange when Published Dashboards is clicked', () => {
    const mockOnTabChange = jest.fn();

    render(
      <DashboardNavigation
        activeTab="available"
        onTabChange={mockOnTabChange}
      />
    );

    const publishedButton = screen.getByText(/Published Dashboards/i);
    fireEvent.click(publishedButton);

    expect(mockOnTabChange).toHaveBeenCalledWith('published');
  });

  it('calls onTabChange when Available Dashboards is clicked', () => {
    const mockOnTabChange = jest.fn();

    render(
      <DashboardNavigation
        activeTab="published"
        onTabChange={mockOnTabChange}
      />
    );

    const availableButton = screen.getByText(/Available Dashboards/i);
    fireEvent.click(availableButton);

    expect(mockOnTabChange).toHaveBeenCalledWith('available');
  });

  it('highlights active tab correctly', () => {
    const mockOnTabChange = jest.fn();

    const { rerender } = render(
      <DashboardNavigation
        activeTab="published"
        onTabChange={mockOnTabChange}
      />
    );

    // Published tab should have active styling
    const publishedButton = screen
      .getByText(/Published Dashboards/i)
      .closest('button');
    expect(publishedButton).toHaveClass('bg-blue-600');

    // Rerender with different active tab
    rerender(
      <DashboardNavigation
        activeTab="available"
        onTabChange={mockOnTabChange}
      />
    );

    // Available tab should now have active styling
    const availableButton = screen
      .getByText(/Available Dashboards/i)
      .closest('button');
    expect(availableButton).toHaveClass('bg-blue-600');
  });
});
