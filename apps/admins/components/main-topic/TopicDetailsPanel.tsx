'use client';

import type { Section } from '@/lib/actions/section-actions';
import MainTopicDetailsPanel, {
  type MainTopicDetailsPanelProps,
} from './MainTopicDetailsPanel';
import SectionDetailsPanel from './SectionDetailsPanel';

interface TopicDetailsPanelProps extends MainTopicDetailsPanelProps {
  selectedSection: Section | null;
  sectionArabicSummary: string;
  sectionEnglishSummary: string;
  initialSectionArabicSummary: string;
  initialSectionEnglishSummary: string;
  onSectionArabicSummaryChange: (value: string) => void;
  onSectionEnglishSummaryChange: (value: string) => void;
  onSectionDescriptionUpdate: (
    description_ar: string | null,
    description_en: string | null
  ) => void;
  isUpdatingSectionDescription: boolean;
}

export default function TopicDetailsPanel({
  selectedTopic,
  selectedSection,
  locale,
  arabicSummary,
  englishSummary,
  onArabicSummaryChange,
  onEnglishSummaryChange,
  onDescriptionUpdate,
  isUpdatingDescription,
  sectionArabicSummary,
  sectionEnglishSummary,
  initialSectionArabicSummary,
  initialSectionEnglishSummary,
  onSectionArabicSummaryChange,
  onSectionEnglishSummaryChange,
  onSectionDescriptionUpdate,
  isUpdatingSectionDescription,
}: TopicDetailsPanelProps) {
  if (selectedSection) {
    return (
      <SectionDetailsPanel
        selectedSection={selectedSection}
        arabicSummary={sectionArabicSummary}
        englishSummary={sectionEnglishSummary}
        initialArabicSummary={initialSectionArabicSummary}
        initialEnglishSummary={initialSectionEnglishSummary}
        onArabicSummaryChange={onSectionArabicSummaryChange}
        onEnglishSummaryChange={onSectionEnglishSummaryChange}
        onDescriptionUpdate={onSectionDescriptionUpdate}
        isUpdatingDescription={isUpdatingSectionDescription}
      />
    );
  }

  return (
    <MainTopicDetailsPanel
      selectedTopic={selectedTopic}
      locale={locale}
      arabicSummary={arabicSummary}
      englishSummary={englishSummary}
      onArabicSummaryChange={onArabicSummaryChange}
      onEnglishSummaryChange={onEnglishSummaryChange}
      onDescriptionUpdate={onDescriptionUpdate}
      isUpdatingDescription={isUpdatingDescription}
    />
  );
}
