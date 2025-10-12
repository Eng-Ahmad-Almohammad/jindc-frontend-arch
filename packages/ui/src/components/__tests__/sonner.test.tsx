import React from 'react';
import { render } from '@testing-library/react';
import { Toaster } from '../sonner';

// Mock sonner library
jest.mock('sonner', () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Toaster: ({ children, ...props }: any) => (
    <div data-testid="toaster" {...props}>
      {children}
    </div>
  ),
}));

describe('Toaster', () => {
  it('renders without crashing', () => {
    const { getByTestId } = render(<Toaster />);
    expect(getByTestId('toaster')).toBeInTheDocument();
  });

  it('applies default theme', () => {
    const { getByTestId } = render(<Toaster />);
    const toaster = getByTestId('toaster');
    expect(toaster).toHaveAttribute('theme', 'system');
  });

  it('accepts custom props', () => {
    const { getByTestId } = render(<Toaster position="top-right" />);
    const toaster = getByTestId('toaster');
    expect(toaster).toHaveAttribute('position', 'top-right');
  });
});
