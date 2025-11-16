import { fireEvent, render, screen } from '@testing-library/react';
import DeleteSectionDialog from '../DeleteSectionDialog';
import React from 'react';
import type { Section } from '@/lib/actions/section-actions';

const mutateMock = jest.fn();
const useDeleteSectionMock = jest.fn();
const originalWarn = console.warn;

jest.mock('@/lib/hooks/sections/useDeleteSection', () => ({
  useDeleteSection: (config: any) => useDeleteSectionMock(config),
}));

const showLoading = jest.fn();
const hideLoading = jest.fn();

jest.mock('@jindc/ui/components/loading-overlay-provider', () => ({
  useLoadingOverlay: () => ({ showLoading, hideLoading }),
}));

let currentLanguage = 'en';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key: string, options?: Record<string, any>) =>
      options?.defaultValue ?? _key,
    i18n: { language: currentLanguage },
  }),
}));

beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation((...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Missing `Description` or `aria-describedby={undefined}` for {DialogContent}')
    ) {
      return;
    }

    originalWarn(...args);
  });
});

afterAll(() => {
  (console.warn as jest.MockInstance<typeof console.warn>).mockRestore();
});

describe('DeleteSectionDialog', () => {
  const baseSection: Section = {
    id: 'section-1',
    name_en: 'Trade Balance',
    name_ar: 'ميزان التجارة',
    description_en: null,
    description_ar: null,
    parent: 'topic-9',
    children_count: 0,
    type: 'section',
    kpi_count: 0,
    has_metadata: false,
    created_at: '',
    updated_at: '',
  };

  let latestConfig: { onSuccess?: () => void } | undefined;

  const renderDialog = (props?: Partial<React.ComponentProps<typeof DeleteSectionDialog>>) =>
    render(
      <DeleteSectionDialog
        open
        onOpenChange={jest.fn()}
        section={baseSection}
        {...props}
      />
    );

  beforeEach(() => {
    jest.clearAllMocks();
    currentLanguage = 'en';
    latestConfig = undefined;
    useDeleteSectionMock.mockImplementation((config) => {
      latestConfig = config;
      return {
        mutate: mutateMock,
        isPending: false,
      };
    });
  });

  it('invokes delete mutation with derived identifiers', () => {
    renderDialog();

    expect(useDeleteSectionMock).toHaveBeenCalledWith(
      expect.objectContaining({ onSuccess: expect.any(Function) })
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(mutateMock).toHaveBeenCalledWith({
      topicId: 'topic-9',
      sectionId: 'section-1',
    });
  });

  it('disables delete button when section is not provided', () => {
    renderDialog({ section: null });

    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });

  it('does not trigger mutation when delete clicked without section', () => {
    renderDialog({ section: null });

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(mutateMock).not.toHaveBeenCalled();
  });

  it('invokes success and closes dialog when mutation succeeds', () => {
    const onOpenChange = jest.fn();
    const onSuccess = jest.fn();

    renderDialog({ onOpenChange, onSuccess });

    latestConfig?.onSuccess?.();

    expect(onSuccess).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes dialog without deleting when cancel is clicked', () => {
    const onOpenChange = jest.fn();

    renderDialog({ onOpenChange });

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(mutateMock).not.toHaveBeenCalled();
  });

  it('renders truncated tooltip for long Arabic section names', () => {
    currentLanguage = 'ar';
    const longName = 'قسم فرعي ذو اسم طويل للغاية يتجاوز الحدود القصوى للأحرف';

    renderDialog({
      section: {
        ...baseSection,
        name_ar: longName,
      },
    });

    expect(
      screen.getByText((content) => content.startsWith('قسم فرعي ذو اسم طويل للغاية'))
    ).toBeInTheDocument();
  });

  it('shows loading overlay while pending and hides it on unmount', () => {
    useDeleteSectionMock.mockImplementation((config) => {
      latestConfig = config;
      return { mutate: mutateMock, isPending: true };
    });

    const { unmount } = renderDialog();

    expect(showLoading).toHaveBeenCalledWith({ spinnerClassName: 'text-brand-primary-danger' });
    expect(screen.getByRole('button', { name: 'Deleting...' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();

    unmount();
    expect(hideLoading).toHaveBeenCalled();
  });
});
