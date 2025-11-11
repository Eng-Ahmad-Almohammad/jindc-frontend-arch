'use client';

import React, { useState } from 'react';
import { Plus, GitBranch, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@jindc/ui/components/button';
import MainTopicListItem from './MainTopicListItem';
import type { Topic } from '@/lib/actions/topic-actions';
import type { Section } from '@/lib/actions/section-actions';
import type { ContentTreeFolder } from '@/lib/actions/content-tree-actions';
import SectionTreeItem from './SectionTreeItem';

interface TopicTreePanelProps {
  selectedTopic: Topic | null;
  sections: Section[];
  sectionFolders: Record<string, ContentTreeFolder[]>;
  selectedSection: Section | null;
  isSectionsLoading: boolean;
  onAddSection: (topic: Topic) => void;
  onTopicSelect: (topic: Topic) => void;
  onSectionSelect: (section: Section) => void;
  onSectionAddFolder: (section: Section) => void;
  onTopicEdit: (topic: Topic) => void;
  onTopicDelete: (topic: Topic) => void;
  onSectionEdit: (section: Section) => void;
  onSectionDelete: (section: Section) => void;
  onFolderEdit: (section: Section, folder: ContentTreeFolder) => void;
  onFolderDelete: (section: Section, folder: ContentTreeFolder) => void;
}

export default function TopicTreePanel({
  selectedTopic,
  sections,
  sectionFolders,
  selectedSection,
  isSectionsLoading,
  onAddSection,
  onTopicSelect,
  onSectionSelect,
  onSectionAddFolder,
  onTopicEdit,
  onTopicDelete,
  onSectionEdit,
  onSectionDelete,
  onFolderEdit,
  onFolderDelete,
}: TopicTreePanelProps) {
  const { t } = useTranslation('topics');
  const [isSectionsOpen, setIsSectionsOpen] = useState(true);
  return (
    <div className="w-full h-full p-4 sm:p-6 lg:py-2 lg:px-8 min-h-[485px] flex flex-col relative">
      {/* Section Title */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-neutral-rich-black">
          {t('subTopics')}
        </h2>
      </div>

      {/* Selected Topic Card */}
      {selectedTopic ? (
        <div className="mb-4">
          <MainTopicListItem
            topic={selectedTopic}
            onAdd={onAddSection}
            onEdit={onTopicEdit}
            onDelete={onTopicDelete}
            onSelect={onTopicSelect}
            isActive={!selectedSection}
            isOpen={isSectionsOpen}
            setIsOpen={setIsSectionsOpen}
          />
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center">
          <GitBranch className="w-12 h-12 sm:w-16 sm:h-16 text-neutral-silver-gray mx-auto mb-3 sm:mb-4" />
          <p className="text-neutral-rich-black text-xs sm:text-sm lg:text-base mb-3 sm:mb-4 px-2 text-center">
            {t('noTopicSelected')}
          </p>
        </div>
      )}

      {/* Sub Topics List Area */}
      {selectedTopic && (
        <div className="flex-1 w-full">
          {isSectionsLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-5 h-5 text-brand-primary animate-spin" />
            </div>
          ) : sections.length > 0 ? (
            <div className="relative flex flex-col gap-6 py-4 ltr:pl-4 rtl:pr-4">
              {isSectionsOpen &&
                sections.map((section, index) => (
                  <SectionTreeItem
                    key={section.id}
                    section={section}
                    folders={sectionFolders[section.id] ?? []}
                    isLast={index === sections.length - 1}
                    isSelected={selectedSection?.id === section.id}
                    onSelect={onSectionSelect}
                    onAddFolder={onSectionAddFolder}
                    onEdit={onSectionEdit}
                    onDelete={onSectionDelete}
                    onFolderEdit={onFolderEdit}
                    onFolderDelete={onFolderDelete}
                  />
                ))}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <p className="text-neutral-rich-black text-xs sm:text-sm text-center">
                {t('noSubTopics')}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Disabled button placeholder when no topic selected */}
      {!selectedTopic && (
        <Button
          disabled
          className="bg-neutral-light-grey text-neutral-silver-gray rounded-sm w-full sm:w-auto mx-auto cursor-not-allowed"
        >
          <Plus size={18} className="sm:w-5 sm:h-5" />
          <span className="text-xs sm:text-sm font-medium">
            {t('subTopics')}
          </span>
        </Button>
      )}
    </div>
  );
}
