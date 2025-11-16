import { render, screen } from '@testing-library/react';
import AdminDashboard from '../page';

describe('AdminDashboard page', () => {
  it('renders dashboard title and welcome message', () => {
    render(<AdminDashboard />);

    expect(screen.getByText('dashboard.title')).toBeInTheDocument();
    expect(screen.getByText('dashboard.welcome')).toBeInTheDocument();
  });
});
