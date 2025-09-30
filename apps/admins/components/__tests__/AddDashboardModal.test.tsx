import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AddDashboardModal } from '../AddDashboardModal';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

describe('AddDashboardModal', () => {
  it('renders with provided data defaults', async () => {
    render(
      <AddDashboardModal
        data={{
          name: 'N',
          link: 'https://x.dev',
          description: 'D',
          active: true,
        }}
      />
    );

    expect(screen.getByDisplayValue('N')).toBeInTheDocument();
    expect(screen.getByDisplayValue('https://x.dev')).toBeInTheDocument();
    expect(screen.getByDisplayValue('D')).toBeInTheDocument();
  });

  it('submits valid form data', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    render(<AddDashboardModal />);

    fireEvent.change(screen.getByPlaceholderText('Enter Name'), {
      target: { value: 'Name' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter Link'), {
      target: { value: 'https://valid.dev' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter Description'), {
      target: { value: 'Desc' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalled();
    });
    consoleSpy.mockRestore();
  });

  it('shows validation error for invalid link', async () => {
    render(<AddDashboardModal />);

    fireEvent.change(screen.getByPlaceholderText('Enter Name'), {
      target: { value: 'Name' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter Link'), {
      target: { value: 'invalid' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.getByText(/invalid link/i)).toBeInTheDocument();
    });
  });
});
