import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import Home from '../page';

// Mock Next.js Image component
jest.mock('next/image', () => ({
  __esModule: true,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  default: ({ src, alt, priority, ...props }: any) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} {...props} />;
  },
}));

// Mock the router hooks for LanguageChanger
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    refresh: jest.fn(),
  }),
  usePathname: () => '/en',
}));

// Mock react-i18next to avoid complex setup in tests
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  I18nextProvider: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock the translation files
jest.mock('@/locales/en/common.json', () => ({
  welcome: 'Welcome to Admin Dashboard',
  greeting: 'Have a great day managing your app!',
  getStarted: 'Get started by editing',
  saveChanges: 'Save and see your changes instantly.',
  deployNow: 'Deploy now',
  readDocs: 'Read our docs',
  clickMe: 'Click me',
  learn: 'Learn',
  examples: 'Examples',
  goToNextjs: 'Go to nextjs.org →',
}));

jest.mock('@/locales/ar/common.json', () => ({
  welcome: 'مرحباً بك في لوحة التحكم',
  greeting: 'أتمنى لك يوماً رائعاً في إدارة تطبيقك!',
  getStarted: 'ابدأ بتحرير',
  saveChanges: 'احفظ وشاهد تغييراتك فوراً.',
  deployNow: 'انشر الآن',
  readDocs: 'اقرأ الوثائق',
  clickMe: 'اضغط هنا',
  learn: 'تعلم',
  examples: 'أمثلة',
  goToNextjs: 'اذهب إلى nextjs.org ←',
}));

describe('Admin Home Page', () => {
  const mockParams = Promise.resolve({ locale: 'en' });

  it('renders the main heading content', async () => {
    const HomeComponent = await Home({ params: mockParams });
    render(HomeComponent);

    await waitFor(() => {
      const logo = screen.getByAltText('Next.js logo');
      expect(logo).toBeInTheDocument();
    });
  });

  it('renders translated welcome message', async () => {
    const HomeComponent = await Home({ params: mockParams });
    render(HomeComponent);

    await waitFor(() => {
      expect(
        screen.getByText('Welcome to Admin Dashboard')
      ).toBeInTheDocument();
    });
  });

  it('renders the instruction list', async () => {
    const HomeComponent = await Home({ params: mockParams });
    render(HomeComponent);

    await waitFor(() => {
      expect(screen.getByText(/Get started by editing/)).toBeInTheDocument();
      expect(screen.getByText('app/page.tsx')).toBeInTheDocument();
      expect(
        screen.getByText('Save and see your changes instantly.')
      ).toBeInTheDocument();
    });
  });

  it('renders action buttons and links', async () => {
    const HomeComponent = await Home({ params: mockParams });
    render(HomeComponent);

    await waitFor(() => {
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
  });

  it('renders the custom button', async () => {
    const HomeComponent = await Home({ params: mockParams });
    render(HomeComponent);

    await waitFor(() => {
      const customButton = screen.getByRole('button', { name: /Click me/ });
      expect(customButton).toBeInTheDocument();
    });
  });

  it('renders footer links', async () => {
    const HomeComponent = await Home({ params: mockParams });
    render(HomeComponent);

    await waitFor(() => {
      const learnLink = screen.getByRole('link', { name: /Learn/ });
      const examplesLink = screen.getByRole('link', { name: /Examples/ });
      const nextjsLink = screen.getByRole('link', { name: /Go to nextjs.org/ });

      expect(learnLink).toBeInTheDocument();
      expect(examplesLink).toBeInTheDocument();
      expect(nextjsLink).toBeInTheDocument();
    });
  });

  it('renders language changer component', async () => {
    const HomeComponent = await Home({ params: mockParams });
    render(HomeComponent);

    await waitFor(() => {
      const languageChanger = screen.getByRole('combobox');
      expect(languageChanger).toBeInTheDocument();
    });
  });

  it('renders client component with translation', async () => {
    const HomeComponent = await Home({ params: mockParams });
    render(HomeComponent);

    await waitFor(() => {
      expect(screen.getByText('greeting')).toBeInTheDocument();
    });
  });
});
