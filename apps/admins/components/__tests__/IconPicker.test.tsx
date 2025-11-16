import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import IconPicker from '../IconPicker';

jest.mock('@/data/icons.json', () => ({
  activity: {
    tags: ['pulse', 'health'],
    categories: ['Medical'],
  },
  'air-vent': {
    tags: ['air', 'cooling'],
    categories: ['Home'],
  },
  accessibility: {
    tags: ['support'],
    categories: ['Accessibility'],
  },
  'missing-icon': {
    tags: [],
    categories: [],
  },
  'untagged-icon': {
    categories: ['Misc'],
  },
  'uncategorized-icon': {
    tags: ['misc'],
  },
}));

jest.mock('lucide-react', () => {
  const React = require('react');
  const createMockIcon = (name: string) =>
    React.forwardRef<SVGSVGElement>((props, ref) => (
      <svg ref={ref} data-testid={`icon-${name}`} {...props} />
    ));

  return {
    __esModule: true,
    Activity: createMockIcon('Activity'),
    AirVent: createMockIcon('AirVent'),
    Accessibility: createMockIcon('Accessibility'),
    UntaggedIcon: createMockIcon('UntaggedIcon'),
    UncategorizedIcon: createMockIcon('UncategorizedIcon'),
  };
});

describe('IconPicker', () => {
  it('lists all categories and filters icons by search input', () => {
    render(<IconPicker />);

    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(['All', 'Accessibility', 'Home', 'Medical', 'Misc']);

    const searchInput = screen.getByPlaceholderText('Search icons...');
    fireEvent.change(searchInput, { target: { value: 'activ' } });

    expect(screen.getByText('activity')).toBeInTheDocument();
    expect(screen.queryByText('air-vent')).not.toBeInTheDocument();
  });

  it('filters icons by selected category', () => {
    render(<IconPicker />);

    const categorySelect = screen.getByRole('combobox');
    fireEvent.change(categorySelect, { target: { value: 'Home' } });

    expect(screen.getByText('air-vent')).toBeInTheDocument();
    expect(screen.queryByText('activity')).not.toBeInTheDocument();

    fireEvent.change(categorySelect, { target: { value: 'Misc' } });

    expect(screen.getByText('untagged-icon')).toBeInTheDocument();
  });

  it('applies selection state and invokes callback on select', () => {
    const handleSelect = jest.fn();
    render(<IconPicker onSelect={handleSelect} />);

    const activityButton = screen.getByRole('button', { name: /activity/i });
    fireEvent.click(activityButton);

    expect(handleSelect).toHaveBeenCalledWith('activity');
    expect(activityButton.className).toContain('bg-blue-50');
  });

  it('respects default selected icon', () => {
    render(<IconPicker defaultSelected="accessibility" />);

    const defaultButton = screen.getByRole('button', { name: /accessibility/i });
    expect(defaultButton.className).toContain('bg-blue-50');
  });

  it('renders fallback message when no icons match search', () => {
    render(<IconPicker />);

    const searchInput = screen.getByPlaceholderText('Search icons...');
    fireEvent.change(searchInput, { target: { value: 'no-match' } });

    expect(
      screen.getByText('No icons found for "no-match".')
    ).toBeInTheDocument();
  });

  it('skips rendering when icon component is unavailable', () => {
    const { container } = render(<IconPicker />);

    expect(
      container.querySelector('[data-testid="icon-MissingIcon"]')
    ).not.toBeInTheDocument();
  });

  it('matches icons via tag search when categories are missing', () => {
    render(<IconPicker />);

    const searchInput = screen.getByPlaceholderText('Search icons...');
    fireEvent.change(searchInput, { target: { value: 'misc' } });

    expect(screen.getByText('uncategorized-icon')).toBeInTheDocument();
  });
});
