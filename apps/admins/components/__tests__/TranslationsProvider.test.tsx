import React from 'react';
import { render } from '@testing-library/react';
import TranslationsProvider from '../TranslationsProvider';

// Mock the i18n modules
jest.mock('react-i18next', () => ({
  I18nextProvider: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('@/app/i18n', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('i18next', () => ({
  createInstance: jest.fn(() => ({
    use: jest.fn(),
    init: jest.fn(),
    services: {
      resourceStore: {
        data: {
          en: { common: { test: 'test' } },
        },
      },
    },
    t: jest.fn(),
  })),
}));

describe('TranslationsProvider', () => {
  const mockProps = {
    children: <div>Test Child</div>,
    locale: 'en',
    namespaces: ['common'],
    resources: { en: { common: { test: 'test' } } },
  };

  it('renders children correctly', () => {
    const { getByText } = render(
      <TranslationsProvider {...mockProps}>
        <div>Test Child</div>
      </TranslationsProvider>
    );

    expect(getByText('Test Child')).toBeInTheDocument();
  });

  it('calls initTranslations with correct parameters', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const initTranslations = require('@/app/i18n').default;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const createInstance = require('i18next').createInstance;

    render(<TranslationsProvider {...mockProps} />);

    expect(createInstance).toHaveBeenCalled();
    expect(initTranslations).toHaveBeenCalledWith(
      'en',
      ['common'],
      expect.any(Object),
      { en: { common: { test: 'test' } } }
    );
  });

  it('handles different locales and namespaces', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const initTranslations = require('@/app/i18n').default;

    const customProps = {
      ...mockProps,
      locale: 'ar',
      namespaces: ['common', 'navigation'],
      resources: { ar: { common: { test: 'اختبار' } } },
    };

    render(<TranslationsProvider {...customProps} />);

    expect(initTranslations).toHaveBeenCalledWith(
      'ar',
      ['common', 'navigation'],
      expect.any(Object),
      { ar: { common: { test: 'اختبار' } } }
    );
  });

  it('works without resources prop', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const initTranslations = require('@/app/i18n').default;

    const propsWithoutResources = {
      ...mockProps,
      resources: undefined,
    };

    render(<TranslationsProvider {...propsWithoutResources} />);

    expect(initTranslations).toHaveBeenCalledWith(
      'en',
      ['common'],
      expect.any(Object),
      undefined
    );
  });
});
