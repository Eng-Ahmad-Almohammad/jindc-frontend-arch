import React from 'react';
import { render, screen } from '@testing-library/react';
import Home from '../test_folders/page';

// Mock the DashboardList component
jest.mock('@/components/DashboardList', () => {
  return function MockDashboardList() {
    return <div data-testid="dashboard-list">Dashboard List</div>;
  };
});

// Mock the LanguageChanger component
jest.mock('@/components/LanguageChanger', () => {
  return function MockLanguageChanger() {
    return (
      <select data-testid="language-selector">
        <option value="en">English</option>
        <option value="ar">Arabic</option>
      </select>
    );
  };
});

describe('Public Home Page', () => {
  it('renders the main page title', () => {
    render(<Home />);

    expect(screen.getByText('Dashboard Portal')).toBeInTheDocument();
  });

  it('renders the dashboard list component', () => {
    render(<Home />);

    expect(screen.getByTestId('dashboard-list')).toBeInTheDocument();
  });

  it('renders language selector', () => {
    render(<Home />);

    const languageSelector = screen.getByTestId('language-selector');
    expect(languageSelector).toBeInTheDocument();
  });
});
