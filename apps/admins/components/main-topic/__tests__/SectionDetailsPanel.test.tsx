import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import SectionDetailsPanel from '../SectionDetailsPanel';
import type { Section } from '@/lib/actions/section-actions';

jest.mock('react-i18next', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  })),
  Trans: ({ children }: { children: React.ReactNode }) => children,
}));

const sectionMetadataHook = {
  response: { data: null, isLoading: false } as {
    data: null | {
      id: number;
      methodology_ar?: string | null;
      methodology_en?: string | null;
      metadata_file?: string | null;
    };
    isLoading: boolean;
  },
};

const createSectionMetadataMutate = jest.fn();
const updateSectionMetadataMutate = jest.fn();

const useSectionMetadataMock = jest.fn(() => sectionMetadataHook.response);
const useCreateSectionMetadataMock = jest.fn(() => ({
  mutate: createSectionMetadataMutate,
  isPending: false,
}));
const useUpdateSectionMetadataMock = jest.fn(() => ({
  mutate: updateSectionMetadataMutate,
  isPending: false,
}));
const useLoadingOverlayMock = jest.fn(() => ({
  showLoading: jest.fn(),
  hideLoading: jest.fn(),
}));

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children: React.ReactNode;
};

const buttonPropsTracker: ButtonProps[] = [];

jest.mock('@/lib/hooks/sections/useSectionMetadata', () => ({
  useSectionMetadata: (...args: unknown[]) => useSectionMetadataMock(...args),
}));

jest.mock('@/lib/hooks/sections/useCreateSectionMetadata', () => ({
  useCreateSectionMetadata: (...args: unknown[]) => useCreateSectionMetadataMock(...args),
}));

jest.mock('@/lib/hooks/sections/useUpdateSectionMetadata', () => ({
  useUpdateSectionMetadata: (...args: unknown[]) => useUpdateSectionMetadataMock(...args),
}));

jest.mock('@jindc/ui/components/loading-overlay-provider', () => ({
  useLoadingOverlay: (...args: unknown[]) => useLoadingOverlayMock(...args),
}));

jest.mock('@jindc/ui/components/button', () => ({
  Button: (props: ButtonProps) => {
    buttonPropsTracker.push(props);
    return <button {...props} />;
  },
}));

type FileUploaderProps = {
  label: string;
  onFileChange: (file: File | null) => void;
};

const fileUploaderTracker: FileUploaderProps[] = [];

jest.mock('../FileUploader', () => ({
  __esModule: true,
  default: (props: FileUploaderProps) => {
    fileUploaderTracker.push(props);
    return (
      <button
        type="button"
        data-testid={`file-uploader-${props.label}`}
        onClick={() => props.onFileChange(new File(['dummy'], 'metadata.pdf'))}
      >
        file-uploader
      </button>
    );
  },
}));

const buildSection = (overrides: Partial<Section> = {}): Section => ({
  id: overrides.id ?? 'section-1',
  type: 'section',
  name_en: overrides.name_en ?? 'Population Demographics',
  name_ar: overrides.name_ar ?? 'التركيبة السكانية',
  description_en: overrides.description_en ?? 'Population summary EN',
  description_ar: overrides.description_ar ?? 'Population summary AR',
  parent: overrides.parent ?? 'topic-1',
  children_count: overrides.children_count ?? 0,
  kpi_count: overrides.kpi_count ?? 0,
  has_metadata: overrides.has_metadata ?? false,
  created_at: overrides.created_at ?? '2024-01-01',
  updated_at: overrides.updated_at ?? '2024-01-01',
});

describe('SectionDetailsPanel', () => {
  const section = buildSection();
  const defaultProps = {
    selectedSection: section,
    arabicSummary: section.description_ar ?? '',
    englishSummary: section.description_en ?? '',
    initialArabicSummary: section.description_ar ?? '',
    initialEnglishSummary: section.description_en ?? '',
    onArabicSummaryChange: jest.fn(),
    onEnglishSummaryChange: jest.fn(),
    onDescriptionUpdate: jest.fn(),
    isUpdatingDescription: false,
  };
  const useTranslationMock = require('react-i18next').useTranslation as jest.Mock;

  beforeEach(() => {
    sectionMetadataHook.response = { data: null, isLoading: false };
    createSectionMetadataMutate.mockReset();
    updateSectionMetadataMutate.mockReset();
    defaultProps.onArabicSummaryChange.mockReset();
    defaultProps.onEnglishSummaryChange.mockReset();
    defaultProps.onDescriptionUpdate.mockReset();
    fileUploaderTracker.length = 0;
    useCreateSectionMetadataMock.mockImplementation(() => ({
      mutate: createSectionMetadataMutate,
      isPending: false,
    }));
    useUpdateSectionMetadataMock.mockImplementation(() => ({
      mutate: updateSectionMetadataMutate,
      isPending: false,
    }));
    useLoadingOverlayMock.mockImplementation(() => ({
      showLoading: jest.fn(),
      hideLoading: jest.fn(),
    }));
    buttonPropsTracker.length = 0;
    useTranslationMock.mockReturnValue({
      t: (key: string) => key,
      i18n: { language: 'en' },
    });
  });

  it('renders placeholder when no section is selected', () => {
    render(<SectionDetailsPanel {...defaultProps} selectedSection={null} />);
    expect(screen.getByText('selectSubTopic')).toBeInTheDocument();
  });

  it('skips metadata initialization while loading', () => {
    sectionMetadataHook.response = {
      isLoading: true,
      data: {
        id: 900,
        methodology_ar: 'مؤقت',
        methodology_en: 'Loading',
        metadata_file: 'loading.pdf',
      },
    };

    render(<SectionDetailsPanel {...defaultProps} />);

    expect(screen.getByLabelText('arabicMethodology')).toHaveValue('');
    expect(screen.getByLabelText('englishMethodology')).toHaveValue('');
  });

  it('renders form with section information', () => {
    render(<SectionDetailsPanel {...defaultProps} />);

    expect(screen.getByText('subTopics')).toBeInTheDocument();
    expect(screen.getByLabelText('arabicSummary')).toHaveValue(
      section.description_ar
    );
    expect(screen.getByLabelText('englishSummary')).toHaveValue(
      section.description_en
    );
    expect(screen.getByLabelText('arabicMethodology')).toHaveValue('');
    expect(screen.getByLabelText('englishMethodology')).toHaveValue('');
  });

  it('enables save button and calls onDescriptionUpdate when summaries change', () => {
    const Wrapper = () => {
      const [arabicSummary, setArabicSummary] = React.useState(
        section.description_ar ?? ''
      );
      const [englishSummary, setEnglishSummary] = React.useState(
        section.description_en ?? ''
      );

      return (
        <SectionDetailsPanel
          {...defaultProps}
          arabicSummary={arabicSummary}
          englishSummary={englishSummary}
          onArabicSummaryChange={setArabicSummary}
          onEnglishSummaryChange={setEnglishSummary}
        />
      );
    };

    render(<Wrapper />);

    fireEvent.change(screen.getByLabelText('englishSummary'), {
      target: { value: 'Updated section summary' },
    });

    const saveButton = screen.getByRole('button', { name: 'save' });
    expect(saveButton).not.toBeDisabled();

    fireEvent.click(saveButton);
    expect(defaultProps.onDescriptionUpdate).toHaveBeenCalledWith(
      section.description_ar,
      'Updated section summary'
    );
  });

  it('creates metadata when new methodology and file are provided', () => {
    render(<SectionDetailsPanel {...defaultProps} />);

    fireEvent.change(screen.getByLabelText('arabicMethodology'), {
      target: { value: 'منهجية عربية' },
    });
    fireEvent.change(screen.getByLabelText('englishMethodology'), {
      target: { value: 'Methodology EN' },
    });

    const uploader = screen.getByTestId('file-uploader-sectionMetadataFile');
    fireEvent.click(uploader);

    const saveButton = screen.getByRole('button', { name: 'save' });
    fireEvent.click(saveButton);

    expect(createSectionMetadataMutate).toHaveBeenCalledWith({
      topicId: section.parent?.toString(),
      sectionId: section.id,
      methodology_ar: 'منهجية عربية',
      methodology_en: 'Methodology EN',
      metadata_file: expect.any(File),
    });
  });

  it('updates metadata when existing methodology changes', () => {
    sectionMetadataHook.response = {
      isLoading: false,
      data: {
        id: 123,
        methodology_ar: 'قديم',
        methodology_en: 'Old methodology',
        metadata_file: 'existing.pdf',
      },
    };

    render(<SectionDetailsPanel {...defaultProps} />);

    fireEvent.change(screen.getByLabelText('englishMethodology'), {
      target: { value: 'New methodology' },
    });

    const saveButton = screen.getByRole('button', { name: 'save' });
    fireEvent.click(saveButton);

    expect(updateSectionMetadataMutate).toHaveBeenCalledWith({
      topicId: section.parent?.toString(),
      sectionId: section.id,
      metadataId: '123',
      methodology_en: 'New methodology',
    });
  });

  it('updates metadata when arabic methodology changes', () => {
    sectionMetadataHook.response = {
      isLoading: false,
      data: {
        id: 124,
        methodology_ar: 'قديم',
        methodology_en: 'Same',
      },
    };

    render(<SectionDetailsPanel {...defaultProps} />);

    fireEvent.change(screen.getByLabelText('arabicMethodology'), {
      target: { value: 'جديد' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(updateSectionMetadataMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        metadataId: '124',
        methodology_ar: 'جديد',
      })
    );
  });

  it('removes existing metadata file when cleared', () => {
    sectionMetadataHook.response = {
      isLoading: false,
      data: {
        id: 321,
        methodology_ar: 'منهجية',
        methodology_en: 'Methodology',
        metadata_file: 'existing.pdf',
      },
    };

    render(<SectionDetailsPanel {...defaultProps} />);

    const uploaderProps = fileUploaderTracker.at(-1);
    act(() => uploaderProps?.onFileChange(null));

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(updateSectionMetadataMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        metadataId: '321',
        removeFile: true,
      })
    );
  });

  it('restores existing metadata file when replacement is cleared', async () => {
    sectionMetadataHook.response = {
      isLoading: false,
      data: {
        id: 99,
        metadata_file: 'existing.pdf',
      },
    };

    render(<SectionDetailsPanel {...defaultProps} />);

    const initialUploader = fileUploaderTracker.at(-1);
    const newFile = new File(['updated'], 'updated.pdf', { type: 'application/pdf' });
    act(() => initialUploader?.onFileChange(newFile));

    const latestUploader = fileUploaderTracker.at(-1);
    act(() => latestUploader?.onFileChange(null));

    fireEvent.click(screen.getByRole('button', { name: 'save' }));
    expect(updateSectionMetadataMutate).not.toHaveBeenCalled();
  });

  it('sends null summaries when fields are cleared', () => {
    const Wrapper = () => {
      const [arabicSummary, setArabicSummary] = React.useState('value');
      const [englishSummary, setEnglishSummary] = React.useState('value');

      return (
        <SectionDetailsPanel
          {...defaultProps}
          arabicSummary={arabicSummary}
          englishSummary={englishSummary}
          onArabicSummaryChange={setArabicSummary}
          onEnglishSummaryChange={setEnglishSummary}
        />
      );
    };

    render(<Wrapper />);

    fireEvent.change(screen.getByLabelText('arabicSummary'), {
      target: { value: '   ' },
    });
    fireEvent.change(screen.getByLabelText('englishSummary'), {
      target: { value: '' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(defaultProps.onDescriptionUpdate).toHaveBeenCalledWith(null, null);
  });

  it('does not trigger metadata mutation when nothing changed', () => {
    sectionMetadataHook.response = {
      data: {
        id: 444,
        methodology_ar: 'A',
        methodology_en: 'B',
        metadata_file: null,
      },
      isLoading: false,
    };

    render(<SectionDetailsPanel {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(updateSectionMetadataMutate).not.toHaveBeenCalled();
    expect(createSectionMetadataMutate).not.toHaveBeenCalled();
  });

  it('uploads replacement file for existing metadata', () => {
    sectionMetadataHook.response = {
      isLoading: false,
      data: {
        id: 555,
        metadata_file: 'old.pdf',
      },
    };

    render(<SectionDetailsPanel {...defaultProps} />);

    const uploaderProps = fileUploaderTracker.at(-1);
    const replacement = new File(['blob'], 'replacement.pdf', {
      type: 'application/pdf',
    });
    act(() => uploaderProps?.onFileChange(replacement));

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(updateSectionMetadataMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        metadataId: '555',
        metadata_file: replacement,
      })
    );
  });

  it('shows loading overlay when metadata mutation is pending', async () => {
    const showLoadingSpy = jest.fn();
    const hideLoadingSpy = jest.fn();

    useUpdateSectionMetadataMock.mockImplementation(() => ({
      mutate: updateSectionMetadataMutate,
      isPending: true,
    }));

    useLoadingOverlayMock.mockImplementation(() => ({
      showLoading: showLoadingSpy,
      hideLoading: hideLoadingSpy,
    }));

    render(<SectionDetailsPanel {...defaultProps} />);

    await waitFor(() =>
      expect(showLoadingSpy).toHaveBeenCalledWith({ spinnerClassName: 'text-brand-primary' })
    );
    expect(hideLoadingSpy).not.toHaveBeenCalled();
  });

  it('creates metadata with null file when only methodology changes', () => {
    render(<SectionDetailsPanel {...defaultProps} />);

    const uploaderProps = fileUploaderTracker.at(-1);
    act(() => uploaderProps?.onFileChange(null));

    fireEvent.change(screen.getByLabelText('englishMethodology'), {
      target: { value: 'Text only' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(createSectionMetadataMutate).toHaveBeenCalledWith({
      topicId: section.parent?.toString(),
      sectionId: section.id,
      methodology_ar: '',
      methodology_en: 'Text only',
      metadata_file: null,
    });
  });

  it('does not proceed with save when nothing is dirty', () => {
    render(<SectionDetailsPanel {...defaultProps} />);

    const saveButtonProps = buttonPropsTracker.at(-1);
    expect(saveButtonProps?.disabled).toBe(true);

    act(() => {
      saveButtonProps?.onClick?.({ preventDefault: jest.fn() } as unknown as React.MouseEvent<HTMLButtonElement>);
    });

    expect(defaultProps.onDescriptionUpdate).not.toHaveBeenCalled();
    expect(createSectionMetadataMutate).not.toHaveBeenCalled();
    expect(updateSectionMetadataMutate).not.toHaveBeenCalled();
  });

  it('uses english locale fallback when topic id is missing', () => {
    const parentlessSection = buildSection({ parent: null });

    const Wrapper = () => {
      const [arabicSummary, setArabicSummary] = React.useState('value');
      const [englishSummary, setEnglishSummary] = React.useState('value');

      return (
        <SectionDetailsPanel
          {...defaultProps}
          selectedSection={parentlessSection}
          arabicSummary={arabicSummary}
          englishSummary={englishSummary}
          initialArabicSummary=""
          initialEnglishSummary=""
          onArabicSummaryChange={setArabicSummary}
          onEnglishSummaryChange={setEnglishSummary}
        />
      );
    };

    render(<Wrapper />);

    fireEvent.change(screen.getByLabelText('englishSummary'), {
      target: { value: 'changed' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(defaultProps.onDescriptionUpdate).toHaveBeenCalledWith('value', 'changed');
    expect(createSectionMetadataMutate).not.toHaveBeenCalled();
    expect(updateSectionMetadataMutate).not.toHaveBeenCalled();
  });

  it('renders Arabic display name when locale is ar', () => {
    useTranslationMock.mockReturnValueOnce({
      t: (key: string) => key,
      i18n: { language: 'ar' },
    });

    const arabicSection = buildSection({ name_ar: 'الاقتصاد الوطني', name_en: 'National Economy' });

    render(<SectionDetailsPanel {...defaultProps} selectedSection={arabicSection} />);

    expect(screen.getByText('الاقتصاد الوطني')).toBeInTheDocument();
  });

  it('handles missing section names gracefully', () => {
    const namelessSection = {
      ...buildSection(),
      name_en: null,
      name_ar: null,
    } as Section;

    render(<SectionDetailsPanel {...defaultProps} selectedSection={namelessSection} />);

    const legend = document.querySelector('legend');
    expect(legend).toBeTruthy();
    expect(legend?.textContent).toBe('');
  });
});
