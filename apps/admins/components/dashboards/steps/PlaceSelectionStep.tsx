'use client';

import { useState, useMemo } from 'react';
import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@jindc/ui/lib/utils';
import { Spinner } from '@jindc/ui/components/spinner';
import { Input } from '@jindc/ui/components/input';
import { Button } from '@jindc/ui/components/button';
import type { SelectedPlace } from '@/lib/types/place-selection';
import { useGovernorates } from '@/lib/hooks/governorate/useGovernorates';
import { useTopics } from '@/lib/hooks/topics/useTopics';
import { useTopicSections } from '@/lib/hooks/topics/useTopicSections';
import { useSectionFolders } from '@/lib/hooks/topics/useSectionFolders';
import type { Topic } from '@/lib/actions/topic-actions';
import type { Section } from '@/lib/actions/section-actions';
import type { Folder } from '@/lib/actions/topic-tree-actions';
import { useDebounce } from '@/lib/hooks/useDebounce';

interface PlaceSelectionStepProps {
  selectedPlace: SelectedPlace | null;
  onPlaceChange: (place: SelectedPlace | null) => void;
  selectedDashboardName?: string | null;
  translations?: {
    mainPage?: string;
    governorate?: string;
    topics?: string;
    selectMainPage?: string;
    selectGovernorate?: string;
    selectTopic?: string;
    selectSection?: string;
    selectFolder?: string;
    loading?: string;
    error?: string;
    searchPlaceholder?: string;
    clearSearch?: string;
  };
}

export default function PlaceSelectionStep({
  selectedPlace,
  onPlaceChange,
  selectedDashboardName,
  translations = {},
}: PlaceSelectionStepProps): React.ReactElement {
  const { i18n } = useTranslation();
  const locale = i18n.language;
  const isArabic = locale === 'ar';

  const [searchTerm, setSearchTerm] = useState<string>('');
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Expanded states - everything starts collapsed
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set()
  );
  const [expandedGovernorates, setExpandedGovernorates] = useState(false);

  // Fetch data
  const { data: governorates, isLoading: isLoadingGovs } = useGovernorates();
  const { data: topics, isLoading: isLoadingTopics } = useTopics();

  // Filter data based on search
  const filteredGovernorates = useMemo(() => {
    if (!governorates || !debouncedSearch.trim()) return governorates || [];
    const search = debouncedSearch.toLowerCase();
    return governorates.filter(
      (gov) =>
        gov.name_en.toLowerCase().includes(search) ||
        gov.name_ar.toLowerCase().includes(search)
    );
  }, [governorates, debouncedSearch]);

  const filteredTopics = useMemo(() => {
    if (!topics || !debouncedSearch.trim()) return topics || [];
    const search = debouncedSearch.toLowerCase();
    return topics.filter(
      (topic) =>
        topic.name_en.toLowerCase().includes(search) ||
        topic.name_ar.toLowerCase().includes(search)
    );
  }, [topics, debouncedSearch]);

  // Handle Main Page selection
  const handleMainPageSelect = () => {
    const newPlace: SelectedPlace = {
      type: 'main',
    };
    onPlaceChange(newPlace);
  };

  // Handle Governorate selection
  const handleGovernorateSelect = (
    govId: string,
    nameEn: string,
    nameAr: string
  ) => {
    const newPlace: SelectedPlace = {
      type: 'gov',
      entity_id: govId,
      name_en: nameEn,
      name_ar: nameAr,
    };
    onPlaceChange(newPlace);
  };

  // Topics are not selectable - they're only for navigation to sections/folders

  // Handle Section selection
  const handleSectionSelect = (section: Section, topic: Topic) => {
    const newPlace: SelectedPlace = {
      type: 'section',
      entity_id: section.id,
      name_en: section.name_en,
      name_ar: section.name_ar,
      path: `${isArabic ? topic.name_ar : topic.name_en} › ${isArabic ? section.name_ar : section.name_en}`,
    };
    onPlaceChange(newPlace);
  };

  // Handle Folder selection
  const handleFolderSelect = (
    folder: Folder,
    section: Section,
    topic: Topic
  ) => {
    const newPlace: SelectedPlace = {
      type: 'folder',
      entity_id: folder.id,
      name_en: folder.name_en,
      name_ar: folder.name_ar,
      path: `${isArabic ? topic.name_ar : topic.name_en} › ${isArabic ? section.name_ar : section.name_en} › ${isArabic ? folder.name_ar : folder.name_en}`,
    };
    onPlaceChange(newPlace);
  };

  // Toggle topic expansion
  const toggleTopic = (topicId: string, event?: React.MouseEvent) => {
    event?.stopPropagation();
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) {
        next.delete(topicId);
      } else {
        next.add(topicId);
      }
      return next;
    });
  };

  // Toggle section expansion
  const toggleSection = (sectionId: string, event?: React.MouseEvent) => {
    event?.stopPropagation();
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const isMainSelected = selectedPlace?.type === 'main';

  return (
    <div className="flex flex-col gap-4">
      {/* Selected Dashboard Info */}
      {selectedDashboardName && (
        <div className="rounded-[16px] border border-neutral-light-silver bg-neutral-white px-4 py-3 text-sm font-semibold text-brand-primary">
          <span>{selectedDashboardName}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={
            translations.searchPlaceholder ||
            (isArabic ? 'ابحث...' : 'Search...')
          }
          className="h-12 rounded-[12px] border-neutral-light-silver bg-neutral-white pr-10 text-neutral-rich-black"
        />
        <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-dark-neutral pointer-events-none" />
        {searchTerm && (
          <Button
            variant="link"
            onClick={() => setSearchTerm('')}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-brand-primary underline p-0 h-auto"
          >
            {translations.clearSearch || (isArabic ? 'مسح' : 'Clear')}
          </Button>
        )}
      </div>

      {/* List Container */}
      <div
        className="rounded-[16px] border border-neutral-light-silver bg-neutral-white max-h-[500px] overflow-y-auto"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <div className="p-3 space-y-2">
          {/* Main Page Item */}
          <ListItem
            label={
              translations.mainPage ||
              (isArabic ? 'الصفحة الرئيسية' : 'Main Page')
            }
            isSelected={isMainSelected}
            onClick={handleMainPageSelect}
            hasChildren={false}
            isExpanded={false}
            isArabic={isArabic}
          />

          {/* Governorates Section */}
          <CollapsibleSection
            label={
              translations.governorate || (isArabic ? 'المحافظات' : 'Provinces')
            }
            count={filteredGovernorates.length}
            isExpanded={expandedGovernorates}
            onToggle={() => setExpandedGovernorates(!expandedGovernorates)}
            isArabic={isArabic}
          >
            {isLoadingGovs ? (
              <div className="flex items-center justify-center py-4">
                <Spinner className="h-4 w-4 text-brand-primary" />
              </div>
            ) : filteredGovernorates.length === 0 ? (
              <div className="py-2 text-sm text-neutral-dark-neutral text-center">
                {translations.error || 'No governorates found'}
              </div>
            ) : (
              expandedGovernorates &&
              filteredGovernorates.map((gov) => {
                const name = isArabic ? gov.name_ar : gov.name_en;
                const isGovSelectedItem =
                  selectedPlace?.type === 'gov' &&
                  selectedPlace.entity_id === gov.id;

                return (
                  <ListItem
                    key={gov.id}
                    label={name}
                    isSelected={isGovSelectedItem}
                    onClick={() =>
                      handleGovernorateSelect(gov.id, gov.name_en, gov.name_ar)
                    }
                    hasChildren={false}
                    isExpanded={false}
                    indentLevel={1}
                    isArabic={isArabic}
                  />
                );
              })
            )}
          </CollapsibleSection>

          {/* Topics Section */}
          <CollapsibleSection
            label={
              translations.topics ||
              (isArabic ? 'المواضيع الرئيسية' : 'Main Topics')
            }
            count={filteredTopics.length}
            isExpanded={expandedTopics.size > 0}
            onToggle={() => {
              if (filteredTopics.length === 0) return;
              // Toggle all topics expanded/collapsed
              if (expandedTopics.size > 0) {
                setExpandedTopics(new Set());
              } else {
                setExpandedTopics(new Set(filteredTopics.map((t) => t.id)));
              }
            }}
            isArabic={isArabic}
          >
            {isLoadingTopics ? (
              <div className="flex items-center justify-center py-4">
                <Spinner className="h-4 w-4 text-brand-primary" />
              </div>
            ) : filteredTopics.length === 0 ? (
              <div className="py-2 text-sm text-neutral-dark-neutral text-center">
                {translations.error || 'No topics found'}
              </div>
            ) : (
              filteredTopics.map((topic) => {
                const topicName = isArabic ? topic.name_ar : topic.name_en;
                const isTopicExpanded = expandedTopics.has(topic.id);

                return (
                  <TopicListItem
                    key={topic.id}
                    topic={topic}
                    topicName={topicName}
                    isExpanded={isTopicExpanded}
                    selectedPlace={selectedPlace}
                    expandedSections={expandedSections}
                    onToggle={(e) => toggleTopic(topic.id, e)}
                    onSectionToggle={toggleSection}
                    onSectionSelect={(section) =>
                      handleSectionSelect(section, topic)
                    }
                    onFolderSelect={(folder, section) =>
                      handleFolderSelect(folder, section, topic)
                    }
                    isArabic={isArabic}
                  />
                );
              })
            )}
          </CollapsibleSection>
        </div>
      </div>
    </div>
  );
}

// List Item Component
interface ListItemProps {
  label: string;
  isSelected: boolean;
  onClick: () => void;
  hasChildren: boolean;
  isExpanded: boolean;
  onToggle?: () => void;
  indentLevel?: number;
  count?: number;
  isArabic?: boolean;
}

function ListItem({
  label,
  isSelected,
  onClick,
  hasChildren,
  isExpanded,
  onToggle,
  indentLevel = 0,
  count,
  isArabic = false,
}: ListItemProps) {
  const ChevronIcon = isExpanded ? ChevronDown : ChevronRight;

  const chevronButton =
    hasChildren && onToggle ? (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className={cn(
          'p-1.5 hover:bg-blue-200 rounded transition-colors flex-shrink-0',
          isSelected && 'hover:bg-blue-200'
        )}
      >
        <ChevronIcon className="h-5 w-5" />
      </button>
    ) : null;

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-lg transition-colors min-h-[44px]',
        isSelected
          ? 'bg-blue-100 text-brand-primary'
          : 'hover:bg-neutral-light-grey',
        indentLevel > 0 && 'ltr:ml-6 rtl:mr-6'
      )}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* For RTL: chevron should be on visual left, so it needs to be last in DOM */}
      {isArabic && hasChildren && onToggle && chevronButton}
      <button
        onClick={onClick}
        className={cn(
          'flex-1 py-2.5 px-3 rounded-lg transition-colors font-medium text-base',
          isArabic ? 'text-right' : 'text-left',
          isSelected
            ? 'text-brand-primary font-semibold'
            : 'text-neutral-rich-black'
        )}
      >
        <span className="inline-block">{label}</span>
        {count !== undefined && count > 0 && (
          <span
            className={cn(
              'text-sm opacity-75 font-normal',
              isArabic ? 'mr-2' : 'ml-2'
            )}
          >
            ({count})
          </span>
        )}
      </button>
      {(!isArabic || !hasChildren || !onToggle) && chevronButton}
    </div>
  );
}

// Collapsible Section Component
interface CollapsibleSectionProps {
  label: string;
  count: number;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  isArabic?: boolean;
}

function CollapsibleSection({
  label,
  count,
  isExpanded,
  onToggle,
  children,
  isArabic = false,
}: CollapsibleSectionProps) {
  const ChevronIcon = isExpanded ? ChevronDown : ChevronRight;

  return (
    <div dir={isArabic ? 'rtl' : 'ltr'}>
      <button
        onClick={onToggle}
        className={cn(
          'w-full flex items-center justify-between min-h-[44px] py-2.5 px-3 rounded-lg hover:bg-neutral-light-grey transition-colors font-medium text-base',
          isArabic ? 'text-right' : 'text-left'
        )}
      >
        <span className="text-neutral-rich-black">{label}</span>
        <div className="flex items-center gap-2">
          {count > 0 && (
            <span className="text-sm text-neutral-dark-neutral font-normal">
              {count}
            </span>
          )}
          <ChevronIcon className="h-5 w-5 text-neutral-dark-neutral flex-shrink-0" />
        </div>
      </button>
      {isExpanded && (
        <div className="ltr:pl-6 rtl:pr-6 space-y-2 pt-1">{children}</div>
      )}
    </div>
  );
}

// Topic List Item Component
interface TopicListItemProps {
  topic: Topic;
  topicName: string;
  isExpanded: boolean;
  selectedPlace: SelectedPlace | null;
  expandedSections: Set<string>;
  onToggle: (e?: React.MouseEvent) => void;
  onSectionToggle: (sectionId: string, e?: React.MouseEvent) => void;
  onSectionSelect: (section: Section) => void;
  onFolderSelect: (folder: Folder, section: Section) => void;
  isArabic: boolean;
}

function TopicListItem({
  topic,
  topicName,
  isExpanded,
  selectedPlace,
  expandedSections,
  onToggle,
  onSectionToggle,
  onSectionSelect,
  onFolderSelect,
  isArabic,
}: TopicListItemProps) {
  const { data: sections, isLoading: isLoadingSections } = useTopicSections(
    isExpanded ? topic.id : null
  );

  const hasSections = (topic.children_count || 0) > 0;

  return (
    <div>
      {/* Topic is not selectable - only expandable for navigation */}
      <div
        className={cn(
          'flex items-center gap-2 rounded-lg transition-colors min-h-[44px]',
          'hover:bg-neutral-light-grey',
          'ltr:ml-6 rtl:mr-6'
        )}
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        {/* For RTL: chevron should be on visual left, so it needs to be last in DOM */}
        {isArabic && hasSections && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle(e);
            }}
            className="p-1.5 hover:bg-blue-200 rounded transition-colors flex-shrink-0"
          >
            {isExpanded ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </button>
        )}
        <div
          className={cn(
            'flex-1 py-2.5 px-3 rounded-lg font-medium text-base text-neutral-rich-black',
            isArabic ? 'text-right' : 'text-left'
          )}
        >
          <span className="inline-block">{topicName}</span>
          {topic.children_count !== undefined && topic.children_count > 0 && (
            <span
              className={cn(
                'text-sm opacity-75 font-normal',
                isArabic ? 'mr-2' : 'ml-2'
              )}
            >
              ({topic.children_count})
            </span>
          )}
        </div>
        {/* For LTR: chevron should be on visual right */}
        {!isArabic && hasSections && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle(e);
            }}
            className="p-1.5 hover:bg-blue-200 rounded transition-colors flex-shrink-0"
          >
            {isExpanded ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      {/* Sections */}
      {isExpanded && hasSections && (
        <div className="ltr:pl-6 rtl:pr-6 space-y-2 pt-1">
          {isLoadingSections ? (
            <div className="flex items-center justify-center py-2">
              <Spinner className="h-3 w-3 text-brand-primary" />
            </div>
          ) : (
            sections?.map((section) => {
              const sectionName = isArabic ? section.name_ar : section.name_en;
              const isSectionSelected =
                selectedPlace?.type === 'section' &&
                selectedPlace.entity_id === section.id;
              const isSectionExpanded = expandedSections.has(section.id);
              const hasFolders = (section.children_count || 0) > 0;

              return (
                <div key={section.id}>
                  <ListItem
                    label={sectionName}
                    isSelected={isSectionSelected}
                    onClick={() => onSectionSelect(section)}
                    hasChildren={hasFolders}
                    isExpanded={isSectionExpanded}
                    onToggle={(e) => {
                      onSectionToggle(section.id, e);
                    }}
                    indentLevel={2}
                    count={section.children_count}
                    isArabic={isArabic}
                  />

                  {/* Folders - only show when section is manually expanded */}
                  {isSectionExpanded && hasFolders && (
                    <SectionFolders
                      section={section}
                      topicId={topic.id}
                      selectedPlace={selectedPlace}
                      onFolderSelect={(folder) =>
                        onFolderSelect(folder, section)
                      }
                      isArabic={isArabic}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// Section Folders Component
interface SectionFoldersProps {
  section: Section;
  topicId: string;
  selectedPlace: SelectedPlace | null;
  onFolderSelect: (folder: Folder) => void;
  isArabic: boolean;
}

function SectionFolders({
  section,
  topicId,
  selectedPlace,
  onFolderSelect,
  isArabic,
}: SectionFoldersProps) {
  const { data: folders, isLoading: isLoadingFolders } = useSectionFolders(
    topicId,
    section.id
  );

  if (isLoadingFolders) {
    return (
      <div className="flex items-center justify-center py-2 ltr:pl-4 rtl:pr-4">
        <Spinner className="h-3 w-3 text-brand-primary" />
      </div>
    );
  }

  return (
    <div className="ltr:pl-6 rtl:pr-6 space-y-2 pt-1">
      {folders?.map((folder) => {
        const folderName = isArabic ? folder.name_ar : folder.name_en;
        const isFolderSelected =
          selectedPlace?.type === 'folder' &&
          selectedPlace.entity_id === folder.id;

        return (
          <ListItem
            key={folder.id}
            label={folderName}
            isSelected={isFolderSelected}
            onClick={() => onFolderSelect(folder)}
            hasChildren={false}
            isExpanded={false}
            indentLevel={3}
            isArabic={isArabic}
          />
        );
      })}
    </div>
  );
}
