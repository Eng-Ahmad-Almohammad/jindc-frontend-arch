import React from 'react';
import { render, screen } from '@testing-library/react';
import Home from '../test_folders/page';

describe('Public Home Page', () => {
  it('renders the section header', () => {
    render(<Home />);
    expect(screen.getByText('Categories')).toBeInTheDocument();
  });

  it('renders loading skeleton cards', () => {
    const { container } = render(<Home />);
    const skeletonCards = container.querySelectorAll('[data-slot="card"]');
    expect(skeletonCards.length).toBeGreaterThan(0);
  });
});
