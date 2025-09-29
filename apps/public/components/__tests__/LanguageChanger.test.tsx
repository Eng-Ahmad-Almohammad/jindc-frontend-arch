import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import LanguageChanger from '../LanguageChanger';

// Mock Next.js navigation
const mockPush = jest.fn();
const mockRefresh = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
  usePathname: () => '/en/public',
}));

// Mock react-i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    i18n: { language: 'en' },
  }),
}));

// Mock i18nConfig
jest.mock('@/i18nConfig', () => ({
  defaultLocale: 'ar',
  prefixDefault: false,
}));

// Mock document.cookie
Object.defineProperty(document, 'cookie', {
  writable: true,
  value: '',
});

describe('LanguageChanger', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    document.cookie = '';
  });

  it('renders language selector with current locale', () => {
    render(<LanguageChanger />);

    const select = screen.getByRole('combobox');
    expect(select).toBeInTheDocument();
    expect(select).toHaveValue('en');
  });

  it('renders language options', () => {
    render(<LanguageChanger />);

    expect(screen.getByText('🇺🇸 English')).toBeInTheDocument();
    expect(screen.getByText('🇸🇦 العربية')).toBeInTheDocument();
  });

  it('handles language change for non-default locale', () => {
    render(<LanguageChanger />);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'ar' } });

    expect(mockPush).toHaveBeenCalledWith('/ar/public');
    expect(mockRefresh).toHaveBeenCalled();
  });

  it('sets cookie when language changes', () => {
    render(<LanguageChanger />);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'ar' } });

    expect(document.cookie).toContain('NEXT_LOCALE=ar');
    expect(document.cookie).toContain('expires=');
    expect(document.cookie).toContain('path=/');
  });

  it('handles language change for default locale with prefix', () => {
    // Mock i18nConfig with prefixDefault: true
    jest.doMock('@/i18nConfig', () => ({
      defaultLocale: 'en',
      prefixDefault: true,
    }));

    render(<LanguageChanger />);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'ar' } });

    expect(mockPush).toHaveBeenCalledWith('/ar/public');
  });

  it('handles language change for default locale without prefix', () => {
    // Mock i18nConfig with prefixDefault: false
    jest.doMock('@/i18nConfig', () => ({
      defaultLocale: 'en',
      prefixDefault: false,
    }));

    render(<LanguageChanger />);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'ar' } });

    expect(mockPush).toHaveBeenCalledWith('/ar/public');
  });

  it('handles language change when current locale is default and prefixDefault is false', () => {
    // Mock the useTranslation hook to return default locale
    jest.doMock('react-i18next', () => ({
      useTranslation: () => ({
        i18n: { language: 'ar' }, // Current locale is default
      }),
    }));

    // Mock i18nConfig with default locale and no prefix
    jest.doMock('@/i18nConfig', () => ({
      defaultLocale: 'ar',
      prefixDefault: false,
    }));

    // Clear module cache and re-import
    jest.resetModules();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const LanguageChanger = require('../LanguageChanger').default;
    render(<LanguageChanger />);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'en' } });

    expect(mockPush).toHaveBeenCalledWith('/en/en/public');
  });

  it('applies correct CSS classes', () => {
    render(<LanguageChanger />);

    const select = screen.getByRole('combobox');
    expect(select).toHaveClass(
      'px-3',
      'py-2',
      'border',
      'border-gray-300',
      'rounded-md',
      'bg-white',
      'dark:bg-gray-800',
      'dark:border-gray-600',
      'dark:text-white'
    );
  });

  it('handles cookie expiration correctly', () => {
    const originalDate = Date;
    const mockDate = new Date('2024-01-01T00:00:00.000Z');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    global.Date = jest.fn(() => mockDate) as any;
    global.Date.now = jest.fn(() => mockDate.getTime());

    render(<LanguageChanger />);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'ar' } });

    // Check that cookie is set with 30 days expiration
    const expectedExpiration = new Date(
      mockDate.getTime() + 30 * 24 * 60 * 60 * 1000
    ).toUTCString();
    expect(document.cookie).toContain(`expires=${expectedExpiration}`);

    global.Date = originalDate;
  });
});
