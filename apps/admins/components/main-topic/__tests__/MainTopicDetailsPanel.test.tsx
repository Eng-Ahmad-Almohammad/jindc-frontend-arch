import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import MainTopicDetailsPanel, {
  type MainTopicDetailsPanelProps,
} from '../MainTopicDetailsPanel';
import type { Topic } from '@/lib/actions/topic-actions';

type IconSelectorProps = {
  label: string;
  selectedIcon: string | null;
  onIconChange: (icon: string | null) => void;
  disabled?: boolean;
  isRequired?: boolean;
};

type FileUploaderProps = {
  label: string;
  acceptedTypes: string[];
  maxSizeMB: number;
  file: File | null;
  onFileChange: (file: File | null) => void;
  locale?: string;
  disabled?: boolean;
  isRequired?: boolean;
  existingFileUrl?: string | null;
};

const iconSelectorTracker: IconSelectorProps[] = [];
const fileUploaderTracker: FileUploaderProps[] = [];
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children: React.ReactNode;
};
const buttonPropsTracker: ButtonProps[] = [];

jest.mock('../IconSelector', () => ({
  __esModule: true,
  default: (props: IconSelectorProps) => {
    iconSelectorTracker.push(props);
    return (
      <button
        type="button"
        data-testid="icon-selector"
        onClick={() => props.onIconChange('align-center')}
      >
        icon-selector
      </button>
    );
  },
}));

jest.mock('../FileUploader', () => ({
  __esModule: true,
  default: (props: FileUploaderProps) => {
    fileUploaderTracker.push(props);
    return (
      <button
        type="button"
        data-testid={`file-uploader-${props.label}`}
        onClick={() =>
          props.onFileChange(new File(['dummy'], `${props.label}.pdf`))
        }
      >
        file-uploader
      </button>
    );
  },
}));

jest.mock('@/lib/hooks/topics/useTopicMetadata', () => ({
  useTopicMetadata: jest.fn(),
}));

jest.mock('@/lib/hooks/topics/useCreateMetadata', () => ({
  useCreateMetadata: jest.fn(),
}));

jest.mock('@/lib/hooks/topics/useUpdateMetadata', () => ({
  useUpdateMetadata: jest.fn(),
}));

jest.mock('@/lib/hooks/topics/useUpdateTopic', () => ({
  useUpdateTopic: jest.fn(),
}));

let showToastMock: jest.Mock;

jest.mock('@/lib/hooks/useToastHttpHandler', () => ({
  useToastHttpHandler: () => {
    showToastMock = jest.fn();
    return {
      showToast: showToastMock,
    };
  },
}));

let showLoadingMock: jest.Mock;
let hideLoadingMock: jest.Mock;

jest.mock('@jindc/ui/components/loading-overlay-provider', () => ({
  useLoadingOverlay: () => {
    showLoadingMock = jest.fn();
    hideLoadingMock = jest.fn();
    return {
      showLoading: showLoadingMock,
      hideLoading: hideLoadingMock,
    };
  },
}));

jest.mock('@jindc/ui/components/button', () => ({
  Button: (props: ButtonProps) => {
    buttonPropsTracker.push(props);
    return <button {...props} />;
  },
}));

const useTopicMetadata = jest.requireMock('@/lib/hooks/topics/useTopicMetadata')
  .useTopicMetadata as jest.Mock;
const useCreateMetadata = jest.requireMock(
  '@/lib/hooks/topics/useCreateMetadata'
).useCreateMetadata as jest.Mock;
const useUpdateMetadata = jest.requireMock(
  '@/lib/hooks/topics/useUpdateMetadata'
).useUpdateMetadata as jest.Mock;
const useUpdateTopic = jest.requireMock('@/lib/hooks/topics/useUpdateTopic')
  .useUpdateTopic as jest.Mock;

const createMetadataMutateMock = jest.fn();
let latestCreateMetadataConfig: any;
const updateMetadataMutateMock = jest.fn();
let latestUpdateMetadataConfig: any;
const updateTopicMutateMock = jest.fn();
let latestUpdateTopicConfig: any;

const buildTopic = (overrides: Partial<Topic> = {}): Topic => ({
  id: overrides.id ?? 'topic-1',
  type: 'topic',
  name_en: overrides.name_en ?? 'National Statistics Overview',
  name_ar: overrides.name_ar ?? 'نظرة عامة على الإحصاءات الوطنية',
  description_en: overrides.description_en ?? 'English description',
  description_ar: overrides.description_ar ?? 'Arabic description',
  parent: null,
  children_count: overrides.children_count ?? 0,
  kpi_count: overrides.kpi_count ?? 0,
  has_metadata: overrides.has_metadata ?? false,
  created_at: overrides.created_at ?? '2024-01-01',
  updated_at: overrides.updated_at ?? '2024-01-01',
});

describe('MainTopicDetailsPanel', () => {
  const topic = buildTopic();
  const defaultProps: MainTopicDetailsPanelProps = {
    selectedTopic: topic,
    locale: 'en',
    arabicSummary: topic.description_ar ?? '',
    englishSummary: topic.description_en ?? '',
    onArabicSummaryChange: jest.fn(),
    onEnglishSummaryChange: jest.fn(),
    onDescriptionUpdate: jest.fn(),
  };

  beforeEach(() => {
    iconSelectorTracker.length = 0;
    fileUploaderTracker.length = 0;
    buttonPropsTracker.length = 0;
    createMetadataMutateMock.mockReset();
    updateMetadataMutateMock.mockReset();
    updateTopicMutateMock.mockReset();
    latestCreateMetadataConfig = undefined;
    latestUpdateMetadataConfig = undefined;
    latestUpdateTopicConfig = undefined;

    useTopicMetadata.mockReturnValue({ data: null, isLoading: false });
    useCreateMetadata.mockImplementation((config) => {
      latestCreateMetadataConfig = config;
      return { mutate: createMetadataMutateMock, isPending: false };
    });
    useUpdateMetadata.mockImplementation((config) => {
      latestUpdateMetadataConfig = config;
      return { mutate: updateMetadataMutateMock, isPending: false };
    });
    useUpdateTopic.mockImplementation((config) => {
      latestUpdateTopicConfig = config;
      return { mutate: updateTopicMutateMock, isPending: false };
    });

    defaultProps.onArabicSummaryChange = jest.fn();
    defaultProps.onEnglishSummaryChange = jest.fn();
    defaultProps.onDescriptionUpdate = jest.fn();
  });

  it('renders placeholder when no topic is selected', () => {
    render(<MainTopicDetailsPanel {...defaultProps} selectedTopic={null} />);

    expect(screen.getByText('noSubTopicSelected')).toBeInTheDocument();
    expect(screen.getByText('selectSubTopic')).toBeInTheDocument();
  });

  it('renders form with selected topic information', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    expect(screen.getByText('mainTopic')).toBeInTheDocument();
    expect(screen.getByLabelText('arabicSummary')).toHaveValue(
      topic.description_ar
    );
    expect(screen.getByLabelText('englishSummary')).toHaveValue(
      topic.description_en
    );

    expect(screen.getByTestId('icon-selector')).toBeInTheDocument();
    const uniqueLabels = new Set(fileUploaderTracker.map((item) => item.label));
    expect(uniqueLabels).toEqual(
      new Set(['coverImage', 'thumbnailImage', 'internationalQualityStandards'])
    );
  });

  it('disables save button when not dirty', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);
    const saveButton = screen.getByRole('button', { name: 'save' });
    expect(saveButton).toBeDisabled();
  });

  it('enables save button when summaries change', () => {
    const Wrapper = () => {
      const [arabicSummary, setArabicSummary] = React.useState(
        topic.description_ar ?? ''
      );
      const [englishSummary, setEnglishSummary] = React.useState(
        topic.description_en ?? ''
      );

      return (
        <MainTopicDetailsPanel
          {...defaultProps}
          arabicSummary={arabicSummary}
          englishSummary={englishSummary}
          onArabicSummaryChange={setArabicSummary}
          onEnglishSummaryChange={setEnglishSummary}
        />
      );
    };

    render(<Wrapper />);

    const arabicTextarea = screen.getByLabelText('arabicSummary');
    fireEvent.change(arabicTextarea, {
      target: { value: 'Updated Arabic summary' },
    });

    const saveButton = screen.getByRole('button', { name: 'save' });
    expect(saveButton).not.toBeDisabled();
  });

  it('initialises metadata state when existing metadata is loaded', () => {
    useTopicMetadata.mockReturnValue({
      data: {
        id: 'meta-1',
        icon: 'activity',
        logo: '/logo.png',
        banner: '/banner.png',
        quality_standards_file: '/quality.pdf',
        updated_at: '2024',
      },
      isLoading: false,
    });

    render(<MainTopicDetailsPanel {...defaultProps} />);

    expect(iconSelectorTracker.at(-1)?.selectedIcon).toBe('activity');
    const propsByLabel = Object.fromEntries(
      fileUploaderTracker.map((props) => [props.label, props])
    );
    expect(propsByLabel['coverImage'].existingFileUrl).toBe('/logo.png');
    expect(propsByLabel['thumbnailImage'].existingFileUrl).toBe('/banner.png');
    expect(propsByLabel['internationalQualityStandards'].existingFileUrl).toBe(
      '/quality.pdf'
    );
  });

  it('shows validation toast when metadata missing required icon', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    fireEvent.click(screen.getByTestId('file-uploader-coverImage'));
    fireEvent.click(screen.getByTestId('file-uploader-thumbnailImage'));
    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'validation.required',
      'metadata.missingIcon'
    );
    expect(createMetadataMutateMock).not.toHaveBeenCalled();
  });

  it('creates metadata when new metadata input is valid', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    fireEvent.click(screen.getByTestId('icon-selector'));
    fireEvent.click(screen.getByTestId('file-uploader-coverImage'));
    fireEvent.click(screen.getByTestId('file-uploader-thumbnailImage'));
    fireEvent.click(
      screen.getByTestId('file-uploader-internationalQualityStandards')
    );
    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(createMetadataMutateMock).toHaveBeenCalledWith({
      topicId: 'topic-1',
      input: expect.objectContaining({
        icon: 'align-center',
        logo: expect.any(File),
        banner: expect.any(File),
        quality_standards_file: expect.any(File),
      }),
    });
  });

  it('requires cover image when creating metadata', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    fireEvent.click(screen.getByTestId('icon-selector'));
    const [, thumbnailUploader] = fileUploaderTracker;
    act(() =>
      thumbnailUploader.onFileChange(
        new File(['thumb'], 'thumb.png', { type: 'image/png' })
      )
    );

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'validation.required',
      'metadata.missingLogo'
    );
  });

  it('requires banner image when creating metadata', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    fireEvent.click(screen.getByTestId('icon-selector'));
    const [coverUploader] = fileUploaderTracker;
    act(() =>
      coverUploader.onFileChange(
        new File(['cover'], 'cover.png', { type: 'image/png' })
      )
    );

    showToastMock.mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'validation.required',
      'metadata.missingBanner'
    );
  });

  it('does not attempt save when state is not dirty', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    const buttonProps = buttonPropsTracker.at(-1);
    expect(buttonProps?.disabled).toBe(true);

    act(() =>
      buttonProps?.onClick?.({ preventDefault: jest.fn() } as unknown as React.MouseEvent<HTMLButtonElement>)
    );

    expect(createMetadataMutateMock).not.toHaveBeenCalled();
    expect(updateMetadataMutateMock).not.toHaveBeenCalled();
    expect(updateTopicMutateMock).not.toHaveBeenCalled();
  });

  it('prevents removing required files for existing metadata and shows toast', () => {
    useTopicMetadata.mockReturnValue({
      data: {
        id: 'meta-2',
        icon: 'activity',
        logo: '/logo.png',
        banner: '/banner.png',
        quality_standards_file: null,
        updated_at: '2024',
      },
      isLoading: false,
    });

    render(<MainTopicDetailsPanel {...defaultProps} />);

    const propsByLabel = Object.fromEntries(
      fileUploaderTracker.map((props) => [props.label, props])
    );

    act(() => propsByLabel['coverImage'].onFileChange(null));
    fireEvent.click(screen.getByRole('button', { name: 'save' }));
    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'validation.required',
      'metadata.missingLogo'
    );

    showToastMock.mockClear();
    act(() =>
      propsByLabel['coverImage'].onFileChange(new File(['cover'], 'cover.png'))
    );
    act(() => propsByLabel['thumbnailImage'].onFileChange(null));
    fireEvent.click(screen.getByRole('button', { name: 'save' }));
    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'validation.required',
      'metadata.missingBanner'
    );
  });

  it('updates metadata with modified assets and quality file changes', () => {
    useTopicMetadata.mockReturnValue({
      data: {
        id: 'meta-3',
        icon: 'activity',
        logo: '/logo.png',
        banner: '/banner.png',
        quality_standards_file: '/old.pdf',
        updated_at: '2024',
      },
      isLoading: false,
    });

    render(<MainTopicDetailsPanel {...defaultProps} />);

    const propsByLabel = Object.fromEntries(
      fileUploaderTracker.map((props) => [props.label, props])
    );

    fireEvent.click(screen.getByTestId('icon-selector'));
    act(() =>
      propsByLabel['coverImage'].onFileChange(new File(['cover'], 'cover.png'))
    );
    act(() =>
      propsByLabel['thumbnailImage'].onFileChange(
        new File(['banner'], 'banner.png')
      )
    );
    act(() => propsByLabel['internationalQualityStandards'].onFileChange(null));

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(updateMetadataMutateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        topicId: 'topic-1',
        metadataId: 'meta-3',
        input: expect.objectContaining({
          icon: 'align-center',
          banner: expect.any(File),
          logo: expect.any(File),
          quality_standards_file: null,
        }),
      })
    );
  });

  it('updates topic descriptions when summaries change', () => {
    const Wrapper = () => {
      const [arabicSummary, setArabicSummary] = React.useState(' baseline ');
      const [englishSummary, setEnglishSummary] = React.useState(' baseline ');

      return (
        <MainTopicDetailsPanel
          {...defaultProps}
          selectedTopic={{
            ...topic,
            description_ar: 'baseline',
            description_en: 'baseline',
          }}
          arabicSummary={arabicSummary}
          englishSummary={englishSummary}
          onArabicSummaryChange={setArabicSummary}
          onEnglishSummaryChange={setEnglishSummary}
        />
      );
    };

    render(<Wrapper />);

    fireEvent.change(screen.getByLabelText('englishSummary'), {
      target: { value: ' updated English ' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(updateTopicMutateMock).toHaveBeenCalledWith({
      id: 'topic-1',
      name_ar: topic.name_ar,
      name_en: topic.name_en,
      description_ar: 'baseline',
      description_en: 'updated English',
    });

    const updatedTopic = {
      description_ar: 'new ar',
      description_en: 'new en',
    };
    latestUpdateTopicConfig.onSuccess(updatedTopic);
    expect(defaultProps.onDescriptionUpdate).toHaveBeenCalledWith(
      'new ar',
      'new en'
    );
  });

  it('handles metadata validation errors by showing toast', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    const error = {
      status: 400,
      error: {
        icon: ['Icon error'],
      },
    };

    latestCreateMetadataConfig.onError(error);
    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'errors.validationTitle',
      'Icon error'
    );
  });

  it('prioritises logo validation errors when present', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    latestCreateMetadataConfig.onError({
      status: 400,
      error: { logo: ['Logo issue'] },
    });

    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'errors.validationTitle',
      'Logo issue'
    );
  });

  it('uses default validation message when API does not provide field errors', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    latestCreateMetadataConfig.onError({ status: 400, error: {} });

    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'errors.validationTitle',
      'errors.validationMessage'
    );
  });

  it('handles metadata validation array fields including node array', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    latestCreateMetadataConfig.onError({
      status: 400,
      error: {
        icon: 'Single icon error',
        node: ['Node array issue'],
      },
    });

    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'errors.validationTitle',
      'Single icon error'
    );
  });

  it('handles update metadata validation error', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    latestUpdateMetadataConfig.onError({
      status: 400,
      error: { banner: ['Update banner error'] },
    });

    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'errors.validationTitle',
      'Update banner error'
    );
  });

  it('handles string metadata validation errors', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    latestCreateMetadataConfig.onError({
      status: 400,
      error: {
        logo: 'Single logo error',
        banner: 'Single banner error',
        quality_standards_file: 'Single quality error',
        node: 'Single node error',
      },
    });

    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'errors.validationTitle',
      'Single logo error'
    );
  });

  it('handles quality standards validation errors', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    latestCreateMetadataConfig.onError({
      status: 400,
      error: {
        quality_standards_file: ['Quality error'],
      },
    });

    expect(showToastMock).toHaveBeenCalledWith(
      'error',
      'errors.validationTitle',
      'Quality error'
    );
  });

  it('logs an error when description update fails', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    render(<MainTopicDetailsPanel {...defaultProps} />);

    latestUpdateTopicConfig.onError?.(new Error('update failed'));

    expect(consoleSpy).toHaveBeenCalledWith(
      'Failed to update topic descriptions:',
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });

  it('shows loading overlay while metadata mutation is pending', () => {
    useCreateMetadata.mockImplementation((config) => {
      latestCreateMetadataConfig = config;
      return { mutate: createMetadataMutateMock, isPending: true };
    });

    const { unmount } = render(<MainTopicDetailsPanel {...defaultProps} />);

    expect(showLoadingMock).toHaveBeenCalledWith({
      spinnerClassName: 'text-brand-primary',
    });
    unmount();
    expect(hideLoadingMock).toHaveBeenCalled();
  });

  it('initialises metadata defaults when optional fields are missing', () => {
    useTopicMetadata.mockReturnValue({
      data: {
        id: 'meta-empty',
        icon: '',
        logo: '',
        banner: '',
        quality_standards_file: 'existing.pdf',
      },
      isLoading: false,
    });

    render(<MainTopicDetailsPanel {...defaultProps} />);

    expect(iconSelectorTracker.at(-1)?.selectedIcon).toBe(null);
  });

  it('renders Arabic legend when locale is ar', () => {
    const arabicTopic = buildTopic({
      name_ar: 'موضوع عربي',
      name_en: 'Arabic topic',
    });

    render(
      <MainTopicDetailsPanel
        {...defaultProps}
        locale="ar"
        selectedTopic={arabicTopic}
      />
    );

    const legend = document.querySelector('legend');
    expect(legend?.textContent).toContain('موضوع عربي');
  });

  it('skips metadata update when non-file quality value matches existing file', () => {
    useTopicMetadata.mockReturnValue({
      data: {
        id: 'meta-unchanged',
        icon: 'activity',
        logo: '/logo.png',
        banner: '/banner.png',
        quality_standards_file: '/quality.pdf',
      },
      isLoading: false,
    });

    render(<MainTopicDetailsPanel {...defaultProps} />);

    const propsByLabel = Object.fromEntries(
      fileUploaderTracker.map((props) => [props.label, props])
    );

    act(() =>
      propsByLabel['internationalQualityStandards'].onFileChange(
        '/quality.pdf' as unknown as File
      )
    );

    const buttonProps = buttonPropsTracker.at(-1);
    act(() =>
      buttonProps?.onClick?.({ preventDefault: jest.fn() } as unknown as React.MouseEvent<HTMLButtonElement>)
    );

    expect(updateMetadataMutateMock).not.toHaveBeenCalled();
  });

  it('updates metadata when icon changes with undefined quality file', () => {
    useTopicMetadata.mockReturnValue({
      data: {
        id: 'meta-5',
        icon: 'activity',
        logo: '/logo.png',
        banner: '/banner.png',
        quality_standards_file: '/quality.pdf',
      },
      isLoading: false,
    });

    render(<MainTopicDetailsPanel {...defaultProps} />);

    fireEvent.click(screen.getByTestId('icon-selector'));
    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(updateMetadataMutateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        input: expect.objectContaining({ icon: 'align-center' }),
      })
    );
  });

  it('updates metadata when quality file is replaced with a new file', () => {
    useTopicMetadata.mockReturnValue({
      data: {
        id: 'meta-4',
        icon: 'activity',
        logo: '/logo.png',
        banner: '/banner.png',
        quality_standards_file: '/old.pdf',
      },
      isLoading: false,
    });

    render(<MainTopicDetailsPanel {...defaultProps} />);

    const propsByLabel = Object.fromEntries(
      fileUploaderTracker.map((props) => [props.label, props])
    );

    act(() =>
      propsByLabel['internationalQualityStandards'].onFileChange(
        new File(['new-quality'], 'quality.pdf', { type: 'application/pdf' })
      )
    );

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(updateMetadataMutateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        input: expect.objectContaining({
          quality_standards_file: expect.any(File),
        }),
      })
    );
  });

  it('truncates topic name when metadata names are missing', () => {
    const namelessTopic: Topic = {
      ...topic,
      name_en: undefined as unknown as string,
      name_ar: undefined as unknown as string,
    };

    render(
      <MainTopicDetailsPanel
        {...defaultProps}
        selectedTopic={namelessTopic}
      />
    );

    const legend = document.querySelector('legend');
    expect(legend?.textContent).toBe('');
  });

  it('does not call onDescriptionUpdate when callback is absent', () => {
    const Wrapper = () => {
      const [arabicSummary, setArabicSummary] = React.useState(
        defaultProps.arabicSummary
      );
      const [englishSummary, setEnglishSummary] = React.useState(
        defaultProps.englishSummary
      );

      return (
        <MainTopicDetailsPanel
          {...defaultProps}
          arabicSummary={arabicSummary}
          englishSummary={englishSummary}
          onArabicSummaryChange={setArabicSummary}
          onEnglishSummaryChange={setEnglishSummary}
          onDescriptionUpdate={undefined}
        />
      );
    };

    render(<Wrapper />);

    fireEvent.change(screen.getByLabelText('englishSummary'), {
      target: { value: 'Updated summary' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'save' }));

    expect(updateTopicMutateMock).toHaveBeenCalled();
    latestUpdateTopicConfig.onSuccess?.({
      description_ar: 'ar',
      description_en: 'en',
    });
  });

  it('persists metadata create and update success handlers', () => {
    render(<MainTopicDetailsPanel {...defaultProps} />);

    latestCreateMetadataConfig.onSuccess?.();
    latestUpdateMetadataConfig.onSuccess?.();
  });

  it('sends null descriptions when inputs cleared', () => {
    const Wrapper = () => {
      const [arabicSummary, setArabicSummary] = React.useState('value');
      const [englishSummary, setEnglishSummary] = React.useState('value');

      return (
        <MainTopicDetailsPanel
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

    expect(updateTopicMutateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        description_ar: null,
        description_en: null,
      })
    );
  });
});
