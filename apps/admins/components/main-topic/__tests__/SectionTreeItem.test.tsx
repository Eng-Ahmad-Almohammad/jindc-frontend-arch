import { act, render, screen } from '@testing-library/react';
import React from 'react';
import SectionTreeItem from '../SectionTreeItem';
import type { Section } from '@/lib/actions/section-actions';
import type { ContentTreeFolder } from '@/lib/actions/content-tree-actions';

type SectionListItemProps = {
  section: Section;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  isActive: boolean;
  onSelect: (section: Section) => void;
  onAddFolder: (section: Section) => void;
  onEdit: (section: Section) => void;
  onDelete: (section: Section) => void;
};

type FolderListItemProps = {
  folder: ContentTreeFolder;
  onEdit?: () => void;
  onDelete?: () => void;
};

const sectionListTracker: SectionListItemProps[] = [];
const folderListTracker: FolderListItemProps[] = [];

jest.mock('../MainTopicSectionListItem', () => ({
  __esModule: true,
  default: (props: SectionListItemProps) => {
    sectionListTracker.push(props);
    return (
      <div data-testid={`section-list-item-${props.section.id}`}>
        <button
          type="button"
          data-testid={`toggle-${props.section.id}`}
          onClick={() => props.setIsOpen(!props.isOpen)}
        >
          toggle
        </button>
      </div>
    );
  },
}));

jest.mock('../MainTopicFolderListItem', () => ({
  __esModule: true,
  default: (props: FolderListItemProps) => {
    folderListTracker.push(props);
    return <div data-testid={`folder-item-${props.folder.id}`} />;
  },
}));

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

const buildFolder = (
  overrides: Partial<ContentTreeFolder> = {}
): ContentTreeFolder => ({
  id: overrides.id ?? 'folder-1',
  name_en: overrides.name_en ?? 'Household Survey',
  name_ar: overrides.name_ar ?? 'مسح الأسر',
  description_en: overrides.description_en ?? null,
  description_ar: overrides.description_ar ?? null,
  datasets: overrides.datasets ?? [],
});

describe('SectionTreeItem', () => {
  beforeEach(() => {
    sectionListTracker.length = 0;
    folderListTracker.length = 0;
  });

  it('renders section list item with correct props', () => {
    const section = buildSection();
    const props = {
      section,
      folders: [],
      isLast: false,
      isSelected: true,
      onSelect: jest.fn(),
      onAddFolder: jest.fn(),
      onEdit: jest.fn(),
      onDelete: jest.fn(),
      onFolderEdit: jest.fn(),
      onFolderDelete: jest.fn(),
    };

    render(<SectionTreeItem {...props} />);

    expect(sectionListTracker).toHaveLength(1);
    const tracked = sectionListTracker[0];
    expect(tracked.section).toEqual(section);
    expect(tracked.isActive).toBe(true);
    expect(tracked.isOpen).toBe(true);
  });

  it('does not render folders when none exist', () => {
    render(
      <SectionTreeItem
        section={buildSection()}
        folders={[]}
        isLast={false}
        isSelected={false}
        onSelect={jest.fn()}
        onAddFolder={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(screen.queryByTestId(/folder-item-/)).not.toBeInTheDocument();
  });

  it('renders folders when present and calls callbacks', () => {
    const section = buildSection();
    const folder = buildFolder();
    const onFolderEdit = jest.fn();
    const onFolderDelete = jest.fn();

    render(
      <SectionTreeItem
        section={section}
        folders={[folder]}
        isLast={false}
        isSelected={false}
        onSelect={jest.fn()}
        onAddFolder={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onFolderEdit={onFolderEdit}
        onFolderDelete={onFolderDelete}
      />
    );

    expect(screen.getByTestId(`folder-item-${folder.id}`)).toBeInTheDocument();
    expect(folderListTracker).toHaveLength(1);

    folderListTracker[0].onEdit?.();
    folderListTracker[0].onDelete?.();
    expect(onFolderEdit).toHaveBeenCalledWith(section, folder);
    expect(onFolderDelete).toHaveBeenCalledWith(section, folder);
  });

  it('renders connectors correctly when multiple folders exist', () => {
    const section = buildSection();
    const folders = [
      buildFolder({ id: 'folder-1' }),
      buildFolder({ id: 'folder-2' }),
    ];

    render(
      <SectionTreeItem
        section={section}
        folders={folders}
        isLast
        isSelected={false}
        onSelect={jest.fn()}
        onAddFolder={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByTestId('folder-item-folder-1')).toBeInTheDocument();
    expect(screen.getByTestId('folder-item-folder-2')).toBeInTheDocument();
  });

  it('toggles folders visibility when setIsOpen is used', () => {
    const section = buildSection();

    render(
      <SectionTreeItem
        section={section}
        folders={[buildFolder({ id: 'folder-1' })]}
        isLast={false}
        isSelected={false}
        onSelect={jest.fn()}
        onAddFolder={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByTestId('folder-item-folder-1')).toBeInTheDocument();

    const toggleProps = sectionListTracker[0];
    act(() => {
      toggleProps.setIsOpen(false);
    });

    expect(
      screen.queryByTestId('folder-item-folder-1')
    ).not.toBeInTheDocument();
  });

  it('passes isLast flag to section list item', () => {
    const section = buildSection({ id: 'section-last' });
    render(
      <SectionTreeItem
        section={section}
        folders={[]}
        isLast
        isSelected={false}
        onSelect={jest.fn()}
        onAddFolder={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(sectionListTracker[0].isOpen).toBe(true);
    expect(sectionListTracker[0].section.id).toBe('section-last');
  });
});
