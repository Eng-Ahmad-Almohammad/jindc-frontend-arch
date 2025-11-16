import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import MainTopicsPage from '../page';
import type { AddItemDialogProps } from '@/components/main-topic/AddItemDialog';

type MockTopic = {
  id: string;
  type: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  parent: string | null;
  children_count: number;
  kpi_count: number;
  has_metadata: boolean;
  created_at: string;
  updated_at: string;
};

type MockFolder = {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  datasets: unknown[];
};

type MockSectionNode = {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  folders?: MockFolder[];
  parent?: string | null;
  has_metadata?: boolean;
  created_at?: string;
  updated_at?: string;
};

type MockContentTree = {
  id: string;
  sections: MockSectionNode[];
} | null;

let mockTopics: MockTopic[] = [];
let mockTopicTree: MockContentTree = null;
let mockTopicsLoading = false;

let latestDialogProps: Record<string, AddItemDialogProps | undefined> = {};
let latestTopicTreePanelProps: any = null;
let latestTopicDetailsPanelProps: any = null;
let latestMainTopicsSliderProps: any = null;
let latestDeleteSectionDialogProps: any = null;
let latestDeleteTopicDialogProps: any = null;
let latestDeleteFolderDialogProps: any = null;

let mockCreateTopicMutation = createMutationMock();
let mockUpdateTopicMutation = createMutationMock();
let mockUpdateDescriptionMutation = createMutationMock();
let mockCreateSectionMutation = createMutationMock();
let mockUpdateSectionNamesMutation = createMutationMock();
let mockUpdateSectionDescriptionMutation = createMutationMock();
let mockCreateFolderMutation = createMutationMock();
let mockUpdateFolderMutation = createMutationMock();

let createTopicConfig: any = null;
let updateTopicConfigs: any[] = [];
let createSectionConfig: any = null;
let updateSectionConfigs: any[] = [];
let createFolderConfig: any = null;
let updateFolderConfig: any = null;

let mockShowToast = jest.fn();
let mockShowLoading = jest.fn();
let mockHideLoading = jest.fn();

let mockTopicTreeResult: {
  data: MockContentTree;
  isLoading: boolean;
  isFetching: boolean;
} = {
  data: mockTopicTree,
  isLoading: false,
  isFetching: false,
};

let useUpdateTopicMocks: ReturnType<typeof createMutationMock>[] = [];
let useUpdateSectionMocks: ReturnType<typeof createMutationMock>[] = [];
let lastUseTopicTreeArgs: Array<string | null> = [];
let updateTopicCallIndex = 0;
let updateSectionCallIndex = 0;

const resetMockData = () => {
  mockTopics = [
    {
      id: 'topic-1',
      type: 'topic',
      name_en: 'Economy',
      name_ar: 'اقتصاد',
      description_en: 'English description',
      description_ar: 'Arabic description',
      parent: null,
      children_count: 1,
      kpi_count: 0,
      has_metadata: false,
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
    },
  ];

  mockTopicTree = {
    id: 'topic-1',
    sections: [
      {
        id: 'section-1',
        name_en: 'Section EN',
        name_ar: 'Section AR',
        description_en: 'Section description EN',
        description_ar: 'Section description AR',
        folders: [
          {
            id: 'folder-1',
            name_en: 'Folder EN',
            name_ar: 'Folder AR',
            description_en: 'Folder description EN',
            description_ar: 'Folder description AR',
            datasets: [],
          },
        ],
        has_metadata: false,
        created_at: '2024-01-01',
        updated_at: '2024-01-01',
      },
    ],
  };
};

function createMutationMock() {
  return {
    mutate: jest.fn(),
    mutateAsync: jest.fn(),
    reset: jest.fn(),
    isPending: false,
  };
}

jest.mock('lucide-react', () => ({
  Plus: (props: React.SVGProps<SVGSVGElement>) => (
    <svg data-testid="plus-icon" {...props} />
  ),
}));

jest.mock('@jindc/ui/components/resizable', () => ({
  ResizablePanelGroup: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="resizable-group">{children}</div>
  ),
  ResizablePanel: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  ResizableHandle: () => <div data-testid="resizable-handle" />,
}));

jest.mock('@jindc/ui/components/loading-overlay-provider', () => ({
  useLoadingOverlay: () => ({
    showLoading: (...args: unknown[]) => mockShowLoading(...args),
    hideLoading: (...args: unknown[]) => mockHideLoading(...args),
    withLoading: jest.fn(),
  }),
}));

jest.mock('@/components/main-topic/AddItemDialog', () => ({
  __esModule: true,
  default: (props: AddItemDialogProps) => {
    latestDialogProps[props.title] = props;

    if (!props.open) {
      return null;
    }

    return (
      <div data-testid={`add-item-dialog-${props.title}`}>
        <button
          type="button"
          onClick={() => props.onOpenChange(false)}
          data-testid={`dialog-close-${props.title}`}
        >
          Close
        </button>
      </div>
    );
  },
}));

jest.mock('@/components/main-topic/MainTopicsSlider', () => ({
  __esModule: true,
  default: (props: any) => {
    latestMainTopicsSliderProps = props;
    return (
      <div data-testid="main-topics-slider">
        <button
          type="button"
          data-testid="slider-select"
          onClick={() => props.onTopicSelect?.(props.topics?.[0])}
        >
          select
        </button>
        <button
          type="button"
          data-testid="slider-edit"
          onClick={() => props.onTopicEdit?.(props.topics?.[0])}
        >
          edit
        </button>
        <button
          type="button"
          data-testid="slider-delete"
          onClick={() => props.onTopicDelete?.(props.topics?.[0])}
        >
          delete
        </button>
      </div>
    );
  },
}));

jest.mock('@/components/main-topic/DeleteTopicDialog', () => () => null);
jest.mock('@/components/main-topic/DeleteTopicDialog', () => ({
  __esModule: true,
  default: (props: any) => {
    latestDeleteTopicDialogProps = props;
    return null;
  },
}));
jest.mock('@/components/main-topic/DeleteSectionDialog', () => ({
  __esModule: true,
  default: (props: any) => {
    latestDeleteSectionDialogProps = props;
    return null;
  },
}));
jest.mock('@/components/main-topic/DeleteFolderDialog', () => ({
  __esModule: true,
  default: (props: any) => {
    latestDeleteFolderDialogProps = props;
    return null;
  },
}));

jest.mock('@/components/main-topic/TopicTreePanel', () => ({
  __esModule: true,
  default: (props: any) => {
    latestTopicTreePanelProps = props;
    const serialized = {
      sections: props.sections,
      selectedTopic: props.selectedTopic,
      selectedSection: props.selectedSection,
      sectionFolders: props.sectionFolders,
    };

    return (
      <div data-testid="topic-tree-panel">
        <span data-testid="topic-tree-state">{JSON.stringify(serialized)}</span>
        <button
          type="button"
          data-testid="tree-add-section"
          onClick={() => props.onAddSection?.(props.selectedTopic)}
        >
          add-section
        </button>
        <button
          type="button"
          data-testid="tree-select-section"
          onClick={() => props.onSectionSelect?.(props.sections?.[0])}
        >
          select-section
        </button>
        <button
          type="button"
          data-testid="tree-add-folder"
          onClick={() =>
            props.onSectionAddFolder?.(props.sections?.[0])
          }
        >
          add-folder
        </button>
        <button
          type="button"
          data-testid="tree-edit-section"
          onClick={() => props.onSectionEdit?.(props.sections?.[0])}
        >
          edit-section
        </button>
        <button
          type="button"
          data-testid="tree-delete-section"
          onClick={() => props.onSectionDelete?.(props.sections?.[0])}
        >
          delete-section
        </button>
        <button
          type="button"
          data-testid="tree-edit-folder"
          onClick={() =>
            props.onFolderEdit?.(
              props.sections?.[0],
              props.sectionFolders?.[props.sections?.[0]?.id]?.[0]
            )
          }
        >
          edit-folder
        </button>
        <button
          type="button"
          data-testid="tree-delete-folder"
          onClick={() =>
            props.onFolderDelete?.(
              props.sections?.[0],
              props.sectionFolders?.[props.sections?.[0]?.id]?.[0]
            )
          }
        >
          delete-folder
        </button>
      </div>
    );
  },
}));

jest.mock('@/components/main-topic/TopicDetailsPanel', () => ({
  __esModule: true,
  default: (props: any) => {
    latestTopicDetailsPanelProps = props;
    const serialized = {
      selectedTopic: props.selectedTopic,
      selectedSection: props.selectedSection,
    };

    return (
      <div data-testid="topic-details-panel">
        <span data-testid="topic-details-state">{JSON.stringify(serialized)}</span>
      </div>
    );
  },
}));

jest.mock('@/lib/hooks/topics/useTopics', () => ({
  useTopics: () => ({
    data: mockTopics,
    isLoading: mockTopicsLoading,
  }),
}));

jest.mock('@/lib/hooks/topics/useCreateTopic', () => ({
  useCreateTopic: (config: unknown) => {
    createTopicConfig = config;
    return mockCreateTopicMutation;
  },
}));

jest.mock('@/lib/hooks/topics/useUpdateTopic', () => ({
  useUpdateTopic: (config: unknown) => {
    const length = useUpdateTopicMocks.length || 1;
    const index = updateTopicCallIndex % length;
    updateTopicConfigs[index] = config;
    updateTopicCallIndex += 1;
    if (!useUpdateTopicMocks[index]) {
      useUpdateTopicMocks[index] = createMutationMock();
    }
    return useUpdateTopicMocks[index];
  },
}));

jest.mock('@/lib/hooks/sections/useCreateSection', () => ({
  useCreateSection: (config: unknown) => {
    createSectionConfig = config;
    return mockCreateSectionMutation;
  },
}));

jest.mock('@/lib/hooks/sections/useUpdateSection', () => ({
  useUpdateSection: (config: unknown) => {
    const length = useUpdateSectionMocks.length || 1;
    const index = updateSectionCallIndex % length;
    updateSectionConfigs[index] = config;
    updateSectionCallIndex += 1;
    if (!useUpdateSectionMocks[index]) {
      useUpdateSectionMocks[index] = createMutationMock();
    }
    return useUpdateSectionMocks[index];
  },
}));

jest.mock('@/lib/hooks/sections/useCreateSectionMetadata', () => ({
  useCreateSectionMetadata: () => createMutationMock(),
}));

jest.mock('@/lib/hooks/sections/useUpdateSectionMetadata', () => ({
  useUpdateSectionMetadata: () => createMutationMock(),
}));

jest.mock('@/lib/hooks/folders/useCreateFolder', () => ({
  useCreateFolder: (config: unknown) => {
    createFolderConfig = config;
    return mockCreateFolderMutation;
  },
}));

jest.mock('@/lib/hooks/folders/useUpdateFolder', () => ({
  useUpdateFolder: (config: unknown) => {
    updateFolderConfig = config;
    return mockUpdateFolderMutation;
  },
}));

jest.mock('@/lib/hooks/content-tree/useTopicTree', () => ({
  useTopicTree: (topicId: string | null) => {
    lastUseTopicTreeArgs.push(topicId);
    return mockTopicTreeResult;
  },
}));

jest.mock('@/lib/hooks/useToastHttpHandler', () => ({
  useToastHttpHandler: () => ({
    showToast: (...args: unknown[]) => mockShowToast(...args),
    handleResponseLike: jest.fn(),
    handleException: jest.fn(),
  }),
}));

describe('MainTopicsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetMockData();
    latestDialogProps = {};
    latestTopicTreePanelProps = null;
    latestTopicDetailsPanelProps = null;
    latestMainTopicsSliderProps = null;
    latestDeleteSectionDialogProps = null;
    latestDeleteTopicDialogProps = null;
    latestDeleteFolderDialogProps = null;

    mockCreateTopicMutation = createMutationMock();
    mockUpdateTopicMutation = createMutationMock();
    mockUpdateDescriptionMutation = createMutationMock();
    useUpdateTopicMocks = [mockUpdateTopicMutation, mockUpdateDescriptionMutation];
    updateTopicConfigs = [];
    createTopicConfig = null;

    mockCreateSectionMutation = createMutationMock();
    mockUpdateSectionNamesMutation = createMutationMock();
    mockUpdateSectionDescriptionMutation = createMutationMock();
    useUpdateSectionMocks = [
      mockUpdateSectionNamesMutation,
      mockUpdateSectionDescriptionMutation,
    ];
    updateSectionConfigs = [];
    createSectionConfig = null;

    mockCreateFolderMutation = createMutationMock();
    mockUpdateFolderMutation = createMutationMock();
    createFolderConfig = null;
    updateFolderConfig = null;

    mockShowToast = jest.fn();
    mockShowLoading = jest.fn();
    mockHideLoading = jest.fn();

    mockTopicTreeResult = {
      data: mockTopicTree,
      isLoading: false,
      isFetching: false,
    };

    mockTopicsLoading = false;
    lastUseTopicTreeArgs = [];
    updateTopicCallIndex = 0;
    updateSectionCallIndex = 0;
  });

  const getTreeState = () =>
    JSON.parse(screen.getByTestId('topic-tree-state').textContent || '{}');

  const getDetailsState = () =>
    JSON.parse(screen.getByTestId('topic-details-state').textContent || '{}');

  const renderPage = () => render(<MainTopicsPage />);

  it('renders the main topics header and action button', async () => {
    renderPage();

    expect(screen.getByText('title')).toBeInTheDocument();
    expect(screen.getByText('addMainTopic')).toBeInTheDocument();

    await waitFor(() => {
      const treeState = getTreeState();
      expect(Array.isArray(treeState.sections)).toBe(true);
      expect(treeState.sections).toHaveLength(1);
      expect(treeState.selectedTopic?.id).toBe('topic-1');
    });

    const detailsState = getDetailsState();
    expect(detailsState.selectedTopic?.id).toBe('topic-1');
    expect(lastUseTopicTreeArgs[0]).toBeNull();
  });

  it('renders empty state when there are no topics', async () => {
    mockTopics = [];
    mockTopicTree = null;
    mockTopicTreeResult = {
      data: mockTopicTree,
      isLoading: false,
      isFetching: false,
    };

    renderPage();

    expect(screen.getByText('title')).toBeInTheDocument();
    expect(screen.getByText('addMainTopic')).toBeInTheDocument();

    await waitFor(() => {
      const treeState = getTreeState();
      expect(treeState.sections).toEqual([]);
      expect(treeState.selectedTopic).toBeNull();
    });

    const detailsState = getDetailsState();
    expect(detailsState.selectedTopic).toBeNull();
  });

  it('opens the add main topic dialog when the button is clicked', async () => {
    renderPage();

    fireEvent.click(screen.getByText('addMainTopic'));

    await waitFor(() => {
      expect(latestDialogProps['addNewMainTopic']?.open).toBe(true);
    });
    expect(
      screen.getByTestId('add-item-dialog-addNewMainTopic')
    ).toBeInTheDocument();
  });

  it('validates main topic names before submitting', async () => {
    renderPage();
    fireEvent.click(screen.getByText('addMainTopic'));

    act(() => {
      latestDialogProps['addNewMainTopic']?.onAction?.('   ', '');
    });

    await waitFor(() => {
      expect(
        latestDialogProps['addNewMainTopic']?.errors?.arabicName
      ).toBeDefined();
      expect(
        latestDialogProps['addNewMainTopic']?.errors?.englishName
      ).toBeDefined();
    });
    expect(mockCreateTopicMutation.mutate).not.toHaveBeenCalled();
  });

  it('creates a main topic when names are valid', async () => {
    renderPage();
    fireEvent.click(screen.getByText('addMainTopic'));

    act(() => {
      latestDialogProps['addNewMainTopic']?.onAction?.(
        '  موضوع جديد',
        ' New Topic '
      );
    });

    await waitFor(() => {
      expect(mockCreateTopicMutation.mutate).toHaveBeenCalledWith({
        name_ar: 'موضوع جديد',
        name_en: 'New Topic',
      });
    });
  });

  it('opens edit topic dialog with initial values and submits update', async () => {
    mockTopics.push({
      id: 'topic-2',
      type: 'topic',
      name_en: 'Health',
      name_ar: 'صحة',
      description_en: null,
      description_ar: null,
      parent: null,
      children_count: 0,
      kpi_count: 0,
      has_metadata: false,
      created_at: '2024-01-02',
      updated_at: '2024-01-02',
    });

    renderPage();

    await waitFor(() => latestMainTopicsSliderProps);
    act(() => {
      latestMainTopicsSliderProps?.onTopicEdit?.(mockTopics[0]);
    });

    await waitFor(() => {
      expect(latestDialogProps['editMainTopic']?.open).toBe(true);
      expect(latestDialogProps['editMainTopic']?.initialValues).toEqual({
        arabicName: 'اقتصاد',
        englishName: 'Economy',
      });
    });

    act(() => {
      latestDialogProps['editMainTopic']?.onAction?.(' اقتصاد معدل ', ' Updated ');
    });

    await waitFor(() => {
      expect(mockUpdateTopicMutation.mutate).toHaveBeenCalledWith({
        id: 'topic-1',
        name_ar: 'اقتصاد معدل',
        name_en: 'Updated',
      });
    });
  });

  it('adds a section for the selected topic', async () => {
    renderPage();

    await waitFor(() => latestTopicTreePanelProps?.selectedTopic);
    fireEvent.click(screen.getByTestId('tree-add-section'));

    await waitFor(() => {
      expect(latestDialogProps['addNewSubTopic']?.open).toBe(true);
    });

    act(() => {
      latestDialogProps['addNewSubTopic']?.onAction?.(' قسم عربي ', ' Section EN ');
    });

    await waitFor(() => {
      expect(mockCreateSectionMutation.mutate).toHaveBeenCalledWith({
        topicId: 'topic-1',
        name_ar: 'قسم عربي',
        name_en: 'Section EN',
      });
    });
  });

  it('surfaces validation errors when section creation fails', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.selectedTopic);
    fireEvent.click(screen.getByTestId('tree-add-section'));

    act(() => {
      (createSectionConfig as any)?.onValidationError?.({
        status: 400,
        error: { name_en: ['exists'], name_ar: ['exists'] },
      });
    });

    await waitFor(() => {
      expect(
        latestDialogProps['addNewSubTopic']?.errors?.englishName?.[0]
      ).toBe('exists');
      expect(
        latestDialogProps['addNewSubTopic']?.errors?.arabicName?.[0]
      ).toBe('exists');
    });
  });

  it('updates section names when editing an existing section', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);

    const section = latestTopicTreePanelProps.sections[0];

    act(() => {
      latestTopicTreePanelProps.onSectionSelect?.(section);
    });
    fireEvent.click(screen.getByTestId('tree-edit-section'));

    await waitFor(() => {
      expect(latestDialogProps['editSubTopic']?.open).toBe(true);
    });

    act(() => {
      latestDialogProps['editSubTopic']?.onAction?.(' قسم معدل ', ' Section Updated ');
    });

    await waitFor(() => {
      expect(mockUpdateSectionNamesMutation.mutate).toHaveBeenCalledWith({
        topicId: 'topic-1',
        sectionId: 'section-1',
        name_ar: 'قسم معدل',
        name_en: 'Section Updated',
      });
    });
  });

  it('updates topic descriptions via details panel', async () => {
    renderPage();
    await waitFor(() => latestTopicDetailsPanelProps);

    act(() => {
      latestTopicDetailsPanelProps.onDescriptionUpdate?.('  new ar  ', ' ');
    });

    await waitFor(() => {
      expect(mockUpdateDescriptionMutation.mutate).toHaveBeenCalledWith({
        id: 'topic-1',
        name_ar: 'اقتصاد',
        name_en: 'Economy',
        description_ar: 'new ar',
        description_en: null,
      });
    });
  });

  it('updates section descriptions via details panel', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);
    const section = latestTopicTreePanelProps.sections[0];

    act(() => {
      latestTopicTreePanelProps.onSectionSelect?.(section);
    });

    await waitFor(() => latestTopicDetailsPanelProps?.selectedSection);

    act(() => {
      latestTopicDetailsPanelProps.onSectionDescriptionUpdate?.(
        'new AR',
        'new EN'
      );
    });

    await waitFor(() => {
      expect(mockUpdateSectionDescriptionMutation.mutate).toHaveBeenCalledWith({
        topicId: 'topic-1',
        sectionId: 'section-1',
        description_ar: 'new AR',
        description_en: 'new EN',
      });
    });
  });

  it('shows a toast when adding a folder without a parent topic', async () => {
    mockTopics = [];
    mockTopicTree = {
      id: 'topic-ghost',
      sections: [],
    };
    mockTopicTreeResult = {
      data: mockTopicTree,
      isLoading: false,
      isFetching: false,
    };

    renderPage();
    await waitFor(() => latestTopicTreePanelProps !== null);

    const orphanSection = {
      id: 'section-orphan',
      parent: 'missing-topic',
      name_en: 'Orphan',
      name_ar: 'يتيم',
    } as any;

    act(() => {
      latestTopicTreePanelProps.onSectionAddFolder?.(orphanSection);
    });

    expect(mockShowToast).toHaveBeenCalled();
  });

  it('creates a folder for the selected section', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);

    fireEvent.click(screen.getByTestId('tree-add-folder'));

    await waitFor(() => {
      expect(latestDialogProps['addNewFolder']?.open).toBe(true);
    });

    act(() => {
      latestDialogProps['addNewFolder']?.onAction?.(' مجلد ', ' Folder ');
    });

    await waitFor(() => {
      expect(mockCreateFolderMutation.mutate).toHaveBeenCalledWith({
        topicId: 'topic-1',
        sectionId: 'section-1',
        name_ar: 'مجلد',
        name_en: 'Folder',
      });
    });
  });

  it('updates folder names when editing', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);

    fireEvent.click(screen.getByTestId('tree-edit-folder'));

    await waitFor(() => {
      expect(latestDialogProps['editFolder']?.open).toBe(true);
    });

    act(() => {
      latestDialogProps['editFolder']?.onAction?.(' مجلد معدل ', ' Folder Updated ');
    });

    await waitFor(() => {
      expect(mockUpdateFolderMutation.mutate).toHaveBeenCalledWith({
        topicId: 'topic-1',
        sectionId: 'section-1',
        folderId: 'folder-1',
        name_ar: 'مجلد معدل',
        name_en: 'Folder Updated',
      });
    });
  });

  it('shows loading overlay while mutations are pending and hides on unmount', async () => {
    mockCreateTopicMutation.isPending = true;
    const { unmount } = renderPage();

    await waitFor(() => {
      expect(mockShowLoading).toHaveBeenCalledWith({
        spinnerClassName: 'text-brand-primary',
      });
    });

    unmount();
    expect(mockHideLoading).toHaveBeenCalled();
  });

  it('resets selected section after successful deletion', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);
    const section = latestTopicTreePanelProps.sections[0];

    act(() => {
      latestTopicTreePanelProps.onSectionSelect?.(section);
    });

    fireEvent.click(screen.getByTestId('tree-delete-section'));
    await waitFor(() => latestDeleteSectionDialogProps);

    act(() => {
      latestDeleteSectionDialogProps.onSuccess?.();
    });

    await waitFor(() => {
      expect(latestTopicDetailsPanelProps?.selectedSection).toBeNull();
    });
  });

  it('clears folder deletion state on success', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);

    fireEvent.click(screen.getByTestId('tree-delete-folder'));
    await waitFor(() => latestDeleteFolderDialogProps);

    act(() => {
      latestDeleteFolderDialogProps.onSuccess?.();
    });

    await waitFor(() => {
      expect(latestDeleteFolderDialogProps?.folder).toBeNull();
    });
  });

  it('invokes topic update success handler to refresh selection', async () => {
    renderPage();
    await waitFor(() => updateTopicConfigs.length === 2);

    const successHandler = updateTopicConfigs[0]?.onSuccess as
      | ((topic: MockTopic) => void)
      | undefined;

    act(() => {
      successHandler?.({
        ...mockTopics[0],
        name_en: 'Updated Economy',
      });
    });

    expect(latestTopicDetailsPanelProps?.selectedTopic?.name_en).toBe(
      'Updated Economy'
    );
  });

  it('invokes folder validation error mapper through update mutation', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);
    fireEvent.click(screen.getByTestId('tree-edit-folder'));

    act(() => {
      (updateFolderConfig as any)?.onValidationError?.({
        status: 400,
        error: { name_en: ['duplicate'], name_ar: ['duplicate'] },
      });
    });

    await waitFor(() => {
      expect(latestDialogProps['editFolder']?.errors?.englishName?.[0]).toBe(
        'duplicate'
      );
      expect(latestDialogProps['editFolder']?.errors?.arabicName?.[0]).toBe(
        'duplicate'
      );
    });
  });

  it('resets dialog state when closed and prevents submission without context', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.selectedTopic);

    fireEvent.click(screen.getByTestId('tree-add-section'));
    await waitFor(() => latestDialogProps['addNewSubTopic']?.open === true);

    act(() => {
      latestDialogProps['addNewSubTopic']?.onAction?.('', '');
    });
    await waitFor(() => {
      expect(
        latestDialogProps['addNewSubTopic']?.errors?.arabicName
      ).toBeDefined();
    });

    act(() => {
      latestDialogProps['addNewSubTopic']?.onOpenChange?.(false);
    });
    await waitFor(() => {
      expect(latestDialogProps['addNewSubTopic']?.errors).toEqual({});
    });

    (mockCreateSectionMutation.mutate as jest.Mock).mockClear();
    act(() => {
      latestDialogProps['addNewSubTopic']?.onAction?.('قسم', 'Section');
    });
    expect(mockCreateSectionMutation.mutate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('tree-add-folder'));
    await waitFor(() => latestDialogProps['addNewFolder']?.open === true);

    act(() => {
      latestDialogProps['addNewFolder']?.onAction?.('', '');
    });
    await waitFor(() => {
      expect(
        latestDialogProps['addNewFolder']?.errors?.arabicName
      ).toBeDefined();
    });

    act(() => {
      latestDialogProps['addNewFolder']?.onOpenChange?.(false);
    });
    await waitFor(() => {
      expect(latestDialogProps['addNewFolder']?.errors).toEqual({});
    });

    (mockCreateFolderMutation.mutate as jest.Mock).mockClear();
    act(() => {
      latestDialogProps['addNewFolder']?.onAction?.('مجلد', 'Folder');
    });
    expect(mockCreateFolderMutation.mutate).not.toHaveBeenCalled();
  });

  it('translates duplicate name validation errors', async () => {
    renderPage();
    fireEvent.click(screen.getByText('addMainTopic'));

    act(() => {
      createTopicConfig?.onError?.({
        status: 400,
        error: {
          name_en: ['English name already exists'],
          name_ar: ['Arabic name already exists'],
        },
      });
    });

    await waitFor(() => {
      expect(
        latestDialogProps['addNewMainTopic']?.errors?.englishName?.[0]
      ).toBe('validation.nameEnAlreadyExists');
      expect(
        latestDialogProps['addNewMainTopic']?.errors?.arabicName?.[0]
      ).toBe('validation.nameArAlreadyExists');
    });
  });

  it('selects a newly created topic after success', async () => {
    const renderResult = renderPage();
    await waitFor(() => latestDialogProps['addNewMainTopic'] !== undefined);

    act(() => {
      createTopicConfig?.onSuccess?.('topic-2');
    });

    mockTopics = [
      ...mockTopics,
      {
        id: 'topic-2',
        type: 'topic',
        name_en: 'Education',
        name_ar: 'تعليم',
        description_en: null,
        description_ar: null,
        parent: null,
        children_count: 0,
        kpi_count: 0,
        has_metadata: false,
        created_at: '2024-01-05',
        updated_at: '2024-01-05',
      },
    ];
    mockTopicTree = { id: 'topic-2', sections: [] };
    mockTopicTreeResult = {
      data: mockTopicTree,
      isLoading: false,
      isFetching: false,
    };

    await act(async () => {
      renderResult.rerender(<MainTopicsPage />);
    });

    await waitFor(() => {
      expect(getDetailsState().selectedTopic?.id).toBe('topic-2');
    });
  });

  it('clears selected section when sections list no longer contains it', async () => {
    const renderResult = renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);
    const section = latestTopicTreePanelProps.sections[0];

    act(() => {
      latestTopicTreePanelProps.onSectionSelect?.(section);
    });
    await waitFor(() => {
      expect(latestTopicDetailsPanelProps?.selectedSection?.id).toBe(
        'section-1'
      );
    });

    mockTopicTree = { id: 'topic-1', sections: [] };
    mockTopicTreeResult = {
      data: mockTopicTree,
      isLoading: false,
      isFetching: false,
    };

    await act(async () => {
      renderResult.rerender(<MainTopicsPage />);
    });

    await waitFor(() => {
      expect(latestTopicDetailsPanelProps?.selectedSection).toBeNull();
    });
  });

  it('selects the next topic after deleting the current one', async () => {
    mockTopics.push({
      id: 'topic-2',
      type: 'topic',
      name_en: 'Education',
      name_ar: 'تعليم',
      description_en: null,
      description_ar: null,
      parent: null,
      children_count: 0,
      kpi_count: 0,
      has_metadata: false,
      created_at: '2024-01-05',
      updated_at: '2024-01-05',
    });

    const renderResult = renderPage();
    await waitFor(() => latestMainTopicsSliderProps);

    act(() => {
      latestMainTopicsSliderProps?.onTopicDelete?.(mockTopics[0]);
    });
    await waitFor(() => latestDeleteTopicDialogProps);

    mockTopics = mockTopics.filter((topic) => topic.id !== 'topic-1');
    mockTopicTree = { id: 'topic-2', sections: [] };
    mockTopicTreeResult = {
      data: mockTopicTree,
      isLoading: false,
      isFetching: false,
    };

    await act(async () => {
      renderResult.rerender(<MainTopicsPage />);
    });

    act(() => {
      latestDeleteTopicDialogProps.onSuccess?.();
    });

    await waitFor(() => {
      expect(getDetailsState().selectedTopic?.id).toBe('topic-2');
    });
  });

  it('clears the selected topic when the last topic is deleted', async () => {
    const renderResult = renderPage();
    await waitFor(() => latestMainTopicsSliderProps);

    act(() => {
      latestMainTopicsSliderProps?.onTopicDelete?.(mockTopics[0]);
    });
    await waitFor(() => latestDeleteTopicDialogProps);

    mockTopics = [];
    mockTopicTree = null;
    mockTopicTreeResult = {
      data: mockTopicTree,
      isLoading: false,
      isFetching: false,
    };

    await act(async () => {
      renderResult.rerender(<MainTopicsPage />);
    });

    act(() => {
      latestDeleteTopicDialogProps.onSuccess?.();
    });

    await waitFor(() => {
      expect(getDetailsState().selectedTopic).toBeNull();
    });
  });

  it('shows validation toast when section description update fails', async () => {
    renderPage();
    await waitFor(() => updateSectionConfigs.length >= 2);

    mockShowToast.mockClear();
    act(() => {
      updateSectionConfigs[1]?.onValidationError?.({
        error: { description_en: ['Invalid data'] },
      });
    });

    expect(mockShowToast).toHaveBeenCalledWith(
      'error',
      'errors.validationTitle',
      'Invalid data'
    );
  });

  it('resets state after successful section creation and edit', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.selectedTopic);

    fireEvent.click(screen.getByTestId('tree-add-section'));
    await waitFor(() => latestDialogProps['addNewSubTopic']?.open === true);

    act(() => {
      createSectionConfig?.onSuccess?.();
    });

    await waitFor(() => {
      expect(latestDialogProps['addNewSubTopic']?.open).toBe(false);
    });

    const section = {
      id: 'section-edit',
      name_en: 'Editable',
      name_ar: 'قابل للتحرير',
      description_en: null,
      description_ar: null,
      parent: 'topic-1',
      type: 'section',
      children_count: 0,
      kpi_count: 0,
      has_metadata: false,
      created_at: '2024-01-03',
      updated_at: '2024-01-03',
    } as any;

    act(() => {
      latestTopicTreePanelProps.onSectionEdit?.(section);
    });
    await waitFor(() => latestDialogProps['editSubTopic']?.open === true);

    act(() => {
      updateSectionConfigs[0]?.onSuccess?.({
        ...section,
        name_en: 'Editable Updated',
        name_ar: 'تم التحديث',
      });
    });

    await waitFor(() => {
      expect(latestDialogProps['editSubTopic']?.open).toBe(false);
    });
  });

  it('resets folder dialogs after successful actions', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);

    fireEvent.click(screen.getByTestId('tree-add-folder'));
    await waitFor(() => latestDialogProps['addNewFolder']?.open === true);

    act(() => {
      createFolderConfig?.onSuccess?.();
    });

    await waitFor(() => {
      expect(latestDialogProps['addNewFolder']?.open).toBe(false);
    });

    fireEvent.click(screen.getByTestId('tree-edit-folder'));
    await waitFor(() => latestDialogProps['editFolder']?.open === true);

    act(() => {
      updateFolderConfig?.onSuccess?.();
    });

    await waitFor(() => {
      expect(latestDialogProps['editFolder']?.open).toBe(false);
    });
  });

  it('falls back to selected topic when folder parent is missing', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);

    const orphanSection = {
      id: 'section-orphan',
      name_en: 'Orphaned Section',
      name_ar: 'قسم يتيم',
      parent: 'missing-topic',
      type: 'section',
    } as any;

    act(() => {
      latestTopicTreePanelProps.onSectionAddFolder?.(orphanSection);
    });

    await waitFor(() => {
      expect(latestDialogProps['addNewFolder']?.open).toBe(true);
    });
  });

  it('skips update handlers when edit context is missing', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);

    fireEvent.click(screen.getByTestId('tree-edit-folder'));
    await waitFor(() => latestDialogProps['editFolder']?.open === true);

    act(() => {
      latestDialogProps['editFolder']?.onOpenChange?.(false);
    });

    (mockUpdateFolderMutation.mutate as jest.Mock).mockClear();
    act(() => {
      latestDialogProps['editFolder']?.onAction?.('مجلد', 'Folder');
    });
    expect(mockUpdateFolderMutation.mutate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('tree-edit-section'));
    await waitFor(() => latestDialogProps['editSubTopic']?.open === true);

    act(() => {
      latestDialogProps['editSubTopic']?.onOpenChange?.(false);
    });

    (mockUpdateSectionNamesMutation.mutate as jest.Mock).mockClear();
    act(() => {
      latestDialogProps['editSubTopic']?.onAction?.('قسم', 'Section');
    });
    expect(mockUpdateSectionNamesMutation.mutate).not.toHaveBeenCalled();
  });

  it('maps section defaults when content tree data is incomplete', async () => {
    mockTopicTree = {
      id: 'topic-1',
      sections: [
        {
          id: 'section-default',
          name_en: 'Default EN',
          name_ar: 'افتراضي',
        },
      ],
    };
    mockTopicTreeResult = {
      data: mockTopicTree,
      isLoading: false,
      isFetching: false,
    };

    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length === 1);

    const derivedSection = latestTopicTreePanelProps.sections[0];
    expect(derivedSection.description_en).toBeNull();
    expect(derivedSection.description_ar).toBeNull();
    expect(derivedSection.children_count).toBe(0);
    expect(derivedSection.has_metadata).toBe(false);
    expect(derivedSection.created_at).toBe('');
    expect(latestTopicTreePanelProps.sectionFolders['section-default']).toEqual(
      []
    );
    expect(derivedSection.parent).toBe('topic-1');
  });

  it('ignores name validation mapping for non-400 responses', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.selectedTopic);

    fireEvent.click(screen.getByTestId('tree-add-section'));
    await waitFor(() => createSectionConfig !== null);

    act(() => {
      createSectionConfig?.onValidationError?.({ status: 500 });
    });

    expect(latestDialogProps['addNewSubTopic']?.errors).toEqual({});
  });

  it('handles section edit validation errors through mapper', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);

    fireEvent.click(screen.getByTestId('tree-edit-section'));
    await waitFor(() => latestDialogProps['editSubTopic']?.open === true);

    act(() => {
      updateSectionConfigs[0]?.onValidationError?.({
        status: 400,
        error: { name_en: ['dup'], name_ar: ['dup'] },
      });
    });

    await waitFor(() => {
      expect(latestDialogProps['editSubTopic']?.errors?.englishName?.[0]).toBe(
        'dup'
      );
      expect(latestDialogProps['editSubTopic']?.errors?.arabicName?.[0]).toBe(
        'dup'
      );
    });
  });

  it('updates topic summaries when description mutation succeeds', async () => {
    renderPage();
    await waitFor(() => updateTopicConfigs.length === 2);

    act(() => {
      updateTopicConfigs[1]?.onSuccess?.({
        ...mockTopics[0],
        description_ar: 'updated ar',
        description_en: 'updated en',
      });
    });

    expect(latestTopicDetailsPanelProps?.arabicSummary).toBe('updated ar');
    expect(latestTopicDetailsPanelProps?.englishSummary).toBe('updated en');
  });

  it('updates section summaries when description mutation succeeds', async () => {
    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);
    const section = latestTopicTreePanelProps.sections[0];

    act(() => {
      latestTopicTreePanelProps.onSectionSelect?.(section);
    });
    await waitFor(() => latestTopicDetailsPanelProps?.selectedSection);

    act(() => {
      updateSectionConfigs[1]?.onSuccess?.({
        ...section,
        description_ar: '  spaced ar  ',
        description_en: ' spaced en ',
      });
    });

    expect(latestTopicDetailsPanelProps?.sectionArabicSummary).toBe('spaced ar');
    expect(latestTopicDetailsPanelProps?.sectionEnglishSummary).toBe('spaced en');
  });

  it('skips topic description updates when no topic is selected', async () => {
    mockTopics = [];
    mockTopicTree = null;
    mockTopicTreeResult = {
      data: mockTopicTree,
      isLoading: false,
      isFetching: false,
    };

    renderPage();
    await waitFor(() => latestTopicDetailsPanelProps !== null);

    (mockUpdateDescriptionMutation.mutate as jest.Mock).mockClear();
    act(() => {
      latestTopicDetailsPanelProps.onDescriptionUpdate?.('ar', 'en');
    });

    expect(mockUpdateDescriptionMutation.mutate).not.toHaveBeenCalled();
  });

  it('skips section description updates when no section is selected', async () => {
    renderPage();
    await waitFor(() => latestTopicDetailsPanelProps !== null);

    (mockUpdateSectionDescriptionMutation.mutate as jest.Mock).mockClear();
    act(() => {
      latestTopicDetailsPanelProps.onSectionDescriptionUpdate?.('ar', 'en');
    });

    expect(mockUpdateSectionDescriptionMutation.mutate).not.toHaveBeenCalled();
  });

  it('resets selected section when switching topics from the slider', async () => {
    mockTopics.push({
      id: 'topic-2',
      type: 'topic',
      name_en: 'Health',
      name_ar: 'صحة',
      description_en: null,
      description_ar: null,
      parent: null,
      children_count: 0,
      kpi_count: 0,
      has_metadata: false,
      created_at: '2024-01-03',
      updated_at: '2024-01-03',
    });

    renderPage();
    await waitFor(() => latestTopicTreePanelProps?.sections?.length);
    const section = latestTopicTreePanelProps.sections[0];

    act(() => {
      latestTopicTreePanelProps.onSectionSelect?.(section);
    });
    await waitFor(() => latestTopicDetailsPanelProps?.selectedSection !== null);

    act(() => {
      latestMainTopicsSliderProps.onTopicSelect?.(mockTopics[1]);
    });

    await waitFor(() => {
      expect(latestTopicDetailsPanelProps?.selectedTopic?.id).toBe('topic-2');
      expect(latestTopicDetailsPanelProps?.selectedSection).toBeNull();
    });
  });

  it('preserves original validation message when translation does not match', async () => {
    renderPage();
    fireEvent.click(screen.getByText('addMainTopic'));

    act(() => {
      createTopicConfig?.onError?.({
        status: 400,
        error: { name_en: ['Unexpected issue'] },
      });
    });

    await waitFor(() => {
      expect(
        latestDialogProps['addNewMainTopic']?.errors?.englishName?.[0]
      ).toBe('Unexpected issue');
    });
  });

  it('falls back to generic validation message when response payload is not string', async () => {
    renderPage();
    await waitFor(() => updateSectionConfigs.length >= 2);

    mockShowToast.mockClear();
    act(() => {
      updateSectionConfigs[1]?.onValidationError?.({
        status: 400,
        error: { unknown: [123] },
      });
    });

    expect(mockShowToast).toHaveBeenCalledWith(
      'error',
      'errors.validationTitle',
      'errors.validationMessage'
    );
  });
});
