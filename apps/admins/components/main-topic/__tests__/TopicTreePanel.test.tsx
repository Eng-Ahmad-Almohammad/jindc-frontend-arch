import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import TopicTreePanel from '../TopicTreePanel';
import type { Topic } from '@/lib/actions/topic-actions';
import type { Section } from '@/lib/actions/section-actions';
import type { ContentTreeFolder } from '@/lib/actions/content-tree-actions';

type SectionTreeItemProps = {
  section: Section;
  folders: ContentTreeFolder[];
  isLast: boolean;
  isSelected: boolean;
  onSelect: (section: Section) => void;
  onAddFolder: (section: Section) => void;
  onEdit: (section: Section) => void;
  onDelete: (section: Section) => void;
  onFolderEdit?: (section: Section, folder: ContentTreeFolder) => void;
  onFolderDelete?: (section: Section, folder: ContentTreeFolder) => void;
};

type MockRecord = {
  props: SectionTreeItemProps;
};

const sectionRenderTracker: MockRecord[] = [];

jest.mock('../MainTopicListItem', () => ({
  __esModule: true,
  default: ({
    topic,
    isActive,
    isOpen,
    onAdd,
    onSelect,
  }: {
    topic: Topic;
    isActive: boolean;
    isOpen: boolean;
    onAdd: (topic: Topic) => void;
    onSelect: (topic: Topic) => void;
  }) => (
    <div data-testid="selected-topic-card">
      <button
        type="button"
        data-testid="topic-card-select"
        onClick={() => onSelect(topic)}
      >
        select
      </button>
      <button
        type="button"
        data-testid="topic-card-add-section"
        onClick={() => onAdd(topic)}
      >
        add-section
      </button>
      <span data-testid="topic-card-active">{String(isActive)}</span>
      <span data-testid="topic-card-open">{String(isOpen)}</span>
    </div>
  ),
}));

jest.mock('../SectionTreeItem', () => ({
  __esModule: true,
  default: (props: SectionTreeItemProps) => {
    sectionRenderTracker.push({ props });
    return (
      <div data-testid={`section-item-${props.section.id}`}>
        <button
          type="button"
          data-testid={`section-select-${props.section.id}`}
          onClick={() => props.onSelect(props.section)}
        >
          select-section
        </button>
        <button
          type="button"
          data-testid={`section-add-folder-${props.section.id}`}
          onClick={() => props.onAddFolder(props.section)}
        >
          add-folder
        </button>
      </div>
    );
  },
}));

const buildTopic = (overrides: Partial<Topic> = {}): Topic => ({
  id: overrides.id ?? 'topic-1',
  type: 'topic',
  name_en: overrides.name_en ?? 'Economy',
  name_ar: overrides.name_ar ?? 'اقتصاد',
  description_en: overrides.description_en ?? null,
  description_ar: overrides.description_ar ?? null,
  parent: null,
  children_count: overrides.children_count ?? 0,
  kpi_count: overrides.kpi_count ?? 0,
  has_metadata: overrides.has_metadata ?? false,
  created_at: overrides.created_at ?? '2024-01-01',
  updated_at: overrides.updated_at ?? '2024-01-01',
});

const buildSection = (overrides: Partial<Section> = {}): Section => ({
  id: overrides.id ?? 'section-1',
  type: 'section',
  name_en: overrides.name_en ?? 'Demographics',
  name_ar: overrides.name_ar ?? 'التركيبة',
  description_en: overrides.description_en ?? null,
  description_ar: overrides.description_ar ?? null,
  parent: overrides.parent ?? 'topic-1',
  children_count: overrides.children_count ?? 0,
  kpi_count: overrides.kpi_count ?? 0,
  has_metadata: overrides.has_metadata ?? false,
  created_at: overrides.created_at ?? '2024-01-01',
  updated_at: overrides.updated_at ?? '2024-01-01',
});

const renderPanel = (
  props: Partial<React.ComponentProps<typeof TopicTreePanel>> = {}
) => {
  const topic = buildTopic();
  const section = buildSection();

  const defaultProps: React.ComponentProps<typeof TopicTreePanel> = {
    selectedTopic: topic,
    sections: [section],
    sectionFolders: { [section.id]: [] },
    selectedSection: null,
    isSectionsLoading: false,
    onAddSection: jest.fn(),
    onTopicSelect: jest.fn(),
    onSectionSelect: jest.fn(),
    onSectionAddFolder: jest.fn(),
    onTopicEdit: jest.fn(),
    onTopicDelete: jest.fn(),
    onSectionEdit: jest.fn(),
    onSectionDelete: jest.fn(),
    onFolderEdit: jest.fn(),
    onFolderDelete: jest.fn(),
  };

  sectionRenderTracker.length = 0;

  return {
    topic,
    section,
    utils: render(<TopicTreePanel {...defaultProps} {...props} />),
    props: { ...defaultProps, ...props },
  };
};

describe('TopicTreePanel', () => {
  it('renders placeholder when no topic is selected', () => {
    renderPanel({ selectedTopic: null, sections: [] });

    expect(screen.getByText('noTopicSelected')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'subTopics' })).toBeDisabled();
  });

  it('shows loader while sections are loading', () => {
    const { utils } = renderPanel({ isSectionsLoading: true });
    const loader = utils.container.querySelector('.animate-spin');
    expect(loader).toBeInTheDocument();
  });

  it('renders empty message when no sections exist', () => {
    renderPanel({ sections: [], sectionFolders: {} });
    expect(screen.getByText('noSubTopics')).toBeInTheDocument();
  });

  it('renders sections when present and propagates callbacks', () => {
    const { topic, section, props } = renderPanel();

    expect(screen.getByTestId('selected-topic-card')).toBeInTheDocument();
    expect(sectionRenderTracker).toHaveLength(1);
    expect(sectionRenderTracker[0].props.section).toEqual(section);
    expect(sectionRenderTracker[0].props.isSelected).toBe(false);

    fireEvent.click(screen.getByTestId('topic-card-add-section'));
    expect(props.onAddSection).toHaveBeenCalledWith(topic);

    fireEvent.click(screen.getByTestId(`section-select-${section.id}`));
    expect(props.onSectionSelect).toHaveBeenCalledWith(section);

    fireEvent.click(screen.getByTestId(`section-add-folder-${section.id}`));
    expect(props.onSectionAddFolder).toHaveBeenCalledWith(section);
  });

  it('uses an empty folder list when sectionFolders entry is missing', () => {
    const { section } = renderPanel({ sectionFolders: {} });

    expect(sectionRenderTracker).toHaveLength(1);
    expect(sectionRenderTracker[0].props.section).toEqual(section);
    expect(sectionRenderTracker[0].props.folders).toEqual([]);
  });
});
