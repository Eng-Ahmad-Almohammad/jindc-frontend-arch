import React from 'react';
import { render, screen } from '@testing-library/react';
import Home from '../page';

// Mock Next.js Image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, priority, ...props }: any) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} {...props} />;
  },
}));

describe('Public Home Page', () => {
  it('renders the main heading content', () => {
    render(<Home />);

    // Check for Next.js logo
    const logo = screen.getByAltText('Next.js logo');
    expect(logo).toBeInTheDocument();
  });

  it('renders the instruction list', () => {
    render(<Home />);

    // Check for the instruction text
    expect(screen.getByText(/Get started by editing/)).toBeInTheDocument();
    expect(screen.getByText('src/app/page.tsx')).toBeInTheDocument();
    expect(
      screen.getByText('Save and see your changes instantly.')
    ).toBeInTheDocument();
  });

  it('renders action buttons and links', () => {
    render(<Home />);

    // Check for deployment and docs links
    const deployLink = screen.getByRole('link', { name: /Deploy now/ });
    const docsLink = screen.getByRole('link', { name: /Read our docs/ });

    expect(deployLink).toBeInTheDocument();
    expect(deployLink).toHaveAttribute(
      'href',
      expect.stringContaining('vercel.com')
    );

    expect(docsLink).toBeInTheDocument();
    expect(docsLink).toHaveAttribute(
      'href',
      expect.stringContaining('nextjs.org/docs')
    );
  });

  it('renders the custom button from UI package', () => {
    render(<Home />);

    const customButton = screen.getByRole('button', { name: /Click me/ });
    expect(customButton).toBeInTheDocument();
  });

  it('renders footer links', () => {
    render(<Home />);

    const learnLink = screen.getByRole('link', { name: /Learn/ });
    const examplesLink = screen.getByRole('link', { name: /Examples/ });
    const nextjsLink = screen.getByRole('link', { name: /Go to nextjs.org/ });

    expect(learnLink).toBeInTheDocument();
    expect(examplesLink).toBeInTheDocument();
    expect(nextjsLink).toBeInTheDocument();
  });
});
