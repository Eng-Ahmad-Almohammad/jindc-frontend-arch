import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Home from '../page';

// Mock react-i18next to avoid complex setup in tests
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
  I18nextProvider: ({ children }: { children: React.ReactNode }) => children,
}));

describe('Admin Home Page', () => {
  it('renders the main heading', () => {
    render(<Home />);
    expect(screen.getByText('Dashboards')).toBeInTheDocument();
  });

  it('renders table column headers', () => {
    render(<Home />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Link')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('renders search input with translated placeholder', () => {
    render(<Home />);
    const input = screen.getByPlaceholderText('Search');
    expect(input).toBeInTheDocument();
  });

  it('renders Add Dashboard button', () => {
    render(<Home />);
    const addBtn = screen.getByRole('button', { name: /Add Dashboard/ });
    expect(addBtn).toBeInTheDocument();
  });

  it('renders Edit action buttons in rows', () => {
    render(<Home />);
    const editButtons = screen.getAllByRole('button', { name: /Edit/ });
    expect(editButtons.length).toBeGreaterThan(0);
  });

  it('shows both Active and Not Active statuses', () => {
    render(<Home />);
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Not Active')).toBeInTheDocument();
  });

  it('opens the Edit dialog when Edit is clicked', () => {
    render(<Home />);
    const editButtons = screen.getAllByRole('button', { name: /Edit/ });
    expect(editButtons.length).toBeGreaterThan(0);
    fireEvent.click(editButtons[0]!);
    expect(screen.getByText('Edit')).toBeInTheDocument();
  });
});
