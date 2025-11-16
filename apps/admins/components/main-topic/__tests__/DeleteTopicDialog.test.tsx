import { fireEvent, render, screen } from '@testing-library/react';
import DeleteTopicDialog from '../DeleteTopicDialog';
import React from 'react';
import type { Topic } from '@/lib/actions/topic-actions';

const mutateMock = jest.fn();
const useDeleteTopicMock = jest.fn();
const originalWarn = console.warn;

jest.mock('@/lib/hooks/topics/useDeleteTopic', () => ({
  useDeleteTopic: (config: any) => useDeleteTopicMock(config),
}));

const showLoading = jest.fn();
const hideLoading = jest.fn();

jest.mock('@jindc/ui/components/loading-overlay-provider', () => ({
  useLoadingOverlay: () => ({ showLoading, hideLoading }),
}));

let currentLanguage = 'en';
const tMock = jest.fn(
  (_key: string, options?: Record<string, any>) => options?.defaultValue ?? _key
);

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (...args: Parameters<typeof tMock>) => tMock(...args),
    i18n: { language: currentLanguage },
  }),
}));

beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation((...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes(
        'Missing `Description` or `aria-describedby={undefined}` for {DialogContent}'
      )
    ) {
      return;
    }

    originalWarn(...args);
  });
});

afterAll(() => {
  (console.warn as jest.MockInstance<typeof console.warn>).mockRestore();
});

describe('DeleteTopicDialog', () => {
  const baseTopic: Topic = {
    id: 'topic-2',
    name_en: 'Economic Performance',
    name_ar: 'الأداء الاقتصادي',
    description_en: null,
    description_ar: null,
    parent: null,
    children_count: 4,
    type: 'topic',
    kpi_count: 0,
    has_metadata: false,
    created_at: '',
    updated_at: '',
  };

  let latestConfig: { onSuccess?: () => void } | undefined;

  const renderDialog = (
    props?: Partial<React.ComponentProps<typeof DeleteTopicDialog>>
  ) =>
    render(
      <DeleteTopicDialog
        open
        onOpenChange={jest.fn()}
        topic={baseTopic}
        {...props}
      />
    );

  beforeEach(() => {
    jest.clearAllMocks();
    currentLanguage = 'en';
    latestConfig = undefined;
    tMock.mockClear();
    useDeleteTopicMock.mockImplementation((config) => {
      latestConfig = config;
      return { mutate: mutateMock, isPending: false };
    });
  });

  it('passes correct topic id to delete mutation', () => {
    currentLanguage = 'ar';
    renderDialog();

    expect(useDeleteTopicMock).toHaveBeenCalledWith(
      expect.objectContaining({ onSuccess: expect.any(Function) })
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(mutateMock).toHaveBeenCalledWith('topic-2');
  });

  it('does not call mutate when topic is null', () => {
    renderDialog({ topic: null });

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(mutateMock).not.toHaveBeenCalled();
  });

  it('invokes success callback and closes dialog on success', () => {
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

  it('closes dialog when header close button is clicked', () => {
    const onOpenChange = jest.fn();
    renderDialog({ onOpenChange });

    fireEvent.click(screen.getByText('Close'));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('shows loading overlay and hides it on unmount when pending', () => {
    useDeleteTopicMock.mockImplementation((config) => {
      latestConfig = config;
      return { mutate: mutateMock, isPending: true };
    });

    const { unmount } = renderDialog();

    expect(showLoading).toHaveBeenCalledWith({
      spinnerClassName: 'text-brand-primary-danger',
    });
    expect(screen.getByRole('button', { name: 'Deleting...' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();

    unmount();
    expect(hideLoading).toHaveBeenCalled();
  });

  it('renders English topic name when locale is not arabic', () => {
    currentLanguage = 'en';
    renderDialog();

    expect(tMock).toHaveBeenCalledWith(
      'deleteTopicMessage',
      expect.objectContaining({
        topicName: 'Economic Performance',
      })
    );
  });

  it('renders Arabic topic name when locale is arabic', () => {
    currentLanguage = 'ar';
    renderDialog();

    expect(tMock).toHaveBeenCalledWith(
      'deleteTopicMessage',
      expect.objectContaining({
        topicName: 'الأداء الاقتصادي',
      })
    );
  });
});
