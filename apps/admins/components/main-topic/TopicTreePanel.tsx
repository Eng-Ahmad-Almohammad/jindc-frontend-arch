'use client';

import { Plus, GitBranch } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@jindc/ui/components/button';
import MainTopicListItem from './MainTopicListItem';
import type { Topic } from '@/lib/actions/topic-actions';

interface TopicTreePanelProps {
  selectedTopic: Topic | null;
  onTopicEdit: (topic: Topic) => void;
  onTopicDelete: (topic: Topic) => void;
}

export default function TopicTreePanel({
  selectedTopic,
  onTopicEdit,
  onTopicDelete,
}: TopicTreePanelProps) {
  const { t } = useTranslation('topics');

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
            onAdd={onTopicEdit}
            onEdit={onTopicEdit}
            onDelete={onTopicDelete}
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

      {/* Sub Topics List Area - Centered in the middle */}
      {selectedTopic && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-neutral-rich-black text-xs sm:text-sm text-center">
            {t('noSubTopics')}
          </p>
        </div>
      )}

      {/* Sub Topics Button - Always visible when topic is selected */}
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
