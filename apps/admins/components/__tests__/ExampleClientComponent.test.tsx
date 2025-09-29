import React from 'react';
import { render, screen } from '@testing-library/react';
import ExampleClientComponent from '../ExampleClientComponent';

// Mock react-i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        greeting: 'Hello, World!',
        welcome: 'Welcome!',
      };
      return translations[key] || key;
    },
  }),
}));

describe('ExampleClientComponent', () => {
  it('renders translated greeting text', () => {
    render(<ExampleClientComponent />);

    expect(screen.getByText('Hello, World!')).toBeInTheDocument();
  });

  it('applies correct CSS classes', () => {
    render(<ExampleClientComponent />);

    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveClass('text-xl', 'text-center', 'mt-4');
  });

  it('renders as h3 element', () => {
    render(<ExampleClientComponent />);

    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toBeInTheDocument();
    expect(heading.tagName).toBe('H3');
  });

  it('uses translation hook correctly', () => {
    // This test verifies the component uses the translation hook
    // The actual translation logic is tested by the mock
    render(<ExampleClientComponent />);

    // Verify the component renders without errors
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
  });
});
