'use client';

import { File } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Spinner } from '@jindc/ui/components/spinner';
import EmblaCards from '@jindc/ui/components/slider';
import MainTopicCard from './MainTopicCard';
import type { Topic } from '@/lib/actions/topic-actions';

interface MainTopicsSliderProps {
  topics: Topic[];
  isLoading: boolean;
  selectedTopic: Topic | null;
  onTopicSelect: (topic: Topic) => void;
  onTopicEdit: (topic: Topic) => void;
  onTopicDelete: (topic: Topic) => void;
}

export default function MainTopicsSlider({
  topics,
  isLoading,
  selectedTopic,
  onTopicSelect,
  onTopicEdit,
  onTopicDelete,
}: MainTopicsSliderProps) {
  const { t } = useTranslation('topics');

  return (
    <div className="lg:py-4 lg:px-6 md:p-6 sm:p-8 flex flex-col">
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner className="size-8 text-brand-primary" />
        </div>
      ) : topics.length === 0 ? (
        <div className="flex flex-col items-center justify-center">
          <div className="flex gap-2 justify-center items-center mb-4">
            <File className="w-16 h-16 text-neutral-silver-gray" />
            <p className="text-neutral-rich-black text-sm sm:text-base">
              {t('noMainTopics')}
            </p>
          </div>
        </div>
      ) : (
        <EmblaCards
          cardsPerSlide={7}
          data={topics.map((topic) => (
            <MainTopicCard
              key={topic.id}
              topic={topic}
              isActive={selectedTopic?.id === topic.id}
              onSelect={onTopicSelect}
              onEdit={onTopicEdit}
              onDelete={onTopicDelete}
            />
          ))}
        />
      )}
      <div className="w-[95%] mx-auto border-b border-neutral-silver-gray mt-4"></div>
    </div>
  );
}
