import { fireEvent, render, screen } from '@testing-library/react';
import DeleteFolderDialog from '../DeleteFolderDialog';
import React from 'react';
import type { ContentTreeFolder } from '@/lib/actions/content-tree-actions';

const mutateMock = jest.fn();
const useDeleteFolderMock = jest.fn();
const originalWarn = console.warn;

jest.mock('@/lib/hooks/folders/useDeleteFolder', () => ({
  useDeleteFolder: (config: any) => useDeleteFolderMock(config),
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

describe('DeleteFolderDialog', () => {
  const baseFolder: ContentTreeFolder = {
    id: 'folder-1',
    name_en: 'Annual Report',
    name_ar: 'التقرير السنوي',
    description_en: null,
    description_ar: null,
    datasets: [],
  };

  let latestConfig: { onSuccess?: () => void } | undefined;

  const renderDialog = (
    props?: Partial<React.ComponentProps<typeof DeleteFolderDialog>>
  ) =>
    render(
      <DeleteFolderDialog
        open
        onOpenChange={jest.fn()}
        folder={baseFolder}
        topicId="topic-1"
        sectionId="section-1"
        {...props}
      />
    );

  beforeEach(() => {
    jest.clearAllMocks();
    currentLanguage = 'en';
    latestConfig = undefined;
    useDeleteFolderMock.mockImplementation((config) => {
      latestConfig = config;
      return { mutate: mutateMock, isPending: false };
    });
  });

  it('calls delete mutation with correct identifiers', () => {
    renderDialog();

    expect(useDeleteFolderMock).toHaveBeenCalledWith(
      expect.objectContaining({ onSuccess: expect.any(Function) })
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(mutateMock).toHaveBeenCalledWith({
      topicId: 'topic-1',
      sectionId: 'section-1',
      folderId: 'folder-1',
    });
  });

  it('does not invoke mutate when identifiers are missing', () => {
    renderDialog({ topicId: null });
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(mutateMock).not.toHaveBeenCalled();

    mutateMock.mockClear();
    renderDialog({ sectionId: null });
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(mutateMock).not.toHaveBeenCalled();
  });

  it('disables delete button when folder is missing', () => {
    renderDialog({ folder: null });

    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });

  it('invokes success callback and closes dialog on successful deletion', () => {
    const onOpenChange = jest.fn();
    const onSuccess = jest.fn();

    renderDialog({ onOpenChange, onSuccess });

    latestConfig?.onSuccess?.();

    expect(onSuccess).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes dialog without mutating when cancel is clicked', () => {
    const onOpenChange = jest.fn();

    renderDialog({ onOpenChange });

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(mutateMock).not.toHaveBeenCalled();
  });

  it('renders truncated tooltip when folder name is long in Arabic', () => {
    currentLanguage = 'ar';
    const longName = 'اسم مجلد طويل للغاية يتجاوز الحد المسموح به للحروف';
    renderDialog({
      folder: {
        ...baseFolder,
        name_ar: longName,
      },
    });

    expect(
      screen.getByText((content) => content.startsWith('اسم مجلد طويل للغاية'))
    ).toBeInTheDocument();
  });

  it('shows loading overlay and disables actions while pending, cleaning up on unmount', () => {
    useDeleteFolderMock.mockImplementation((config) => {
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
});
