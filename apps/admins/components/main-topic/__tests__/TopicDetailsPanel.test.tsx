import { render } from '@testing-library/react';
import React from 'react';
import TopicDetailsPanel from '../TopicDetailsPanel';
import type { Topic } from '@/lib/actions/topic-actions';
import type { Section } from '@/lib/actions/section-actions';

const mockMainTopicDetailsPanel = jest.fn((props: unknown) => (
  <div data-testid="main-topic-panel" />
));
const mockSectionDetailsPanel = jest.fn((props: unknown) => (
  <div data-testid="section-panel" />
));

jest.mock('../MainTopicDetailsPanel', () => {
  return {
    __esModule: true,
    default: (props: unknown) => {
      mockMainTopicDetailsPanel(props);
      return <div data-testid="main-topic-panel" />;
    },
  };
});

jest.mock('../SectionDetailsPanel', () => {
  return {
    __esModule: true,
    default: (props: unknown) => {
      mockSectionDetailsPanel(props);
      return <div data-testid="section-panel" />;
    },
  };
});

const buildTopic = (overrides: Partial<Topic> = {}): Topic => ({
  id: overrides.id ?? 'topic-1',
  type: 'topic',
  name_en: overrides.name_en ?? 'Economic Indicators',
  name_ar: overrides.name_ar ?? 'المؤشرات الاقتصادية',
  description_en: overrides.description_en ?? 'English summary',
  description_ar: overrides.description_ar ?? 'Arabic summary',
  parent: null,
  children_count: overrides.children_count ?? 2,
  kpi_count: overrides.kpi_count ?? 0,
  has_metadata: overrides.has_metadata ?? false,
  created_at: overrides.created_at ?? '2024-01-01',
  updated_at: overrides.updated_at ?? '2024-01-01',
});

const buildSection = (overrides: Partial<Section> = {}): Section => ({
  id: overrides.id ?? 'section-1',
  type: 'section',
  name_en: overrides.name_en ?? 'GDP Growth',
  name_ar: overrides.name_ar ?? 'نمو الناتج المحلي الإجمالي',
  description_en: overrides.description_en ?? 'Section English summary',
  description_ar: overrides.description_ar ?? 'Section Arabic summary',
  parent: overrides.parent ?? 'topic-1',
  children_count: overrides.children_count ?? 0,
  kpi_count: overrides.kpi_count ?? 0,
  has_metadata: overrides.has_metadata ?? false,
  created_at: overrides.created_at ?? '2024-01-02',
  updated_at: overrides.updated_at ?? '2024-01-02',
});

describe('TopicDetailsPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders MainTopicDetailsPanel when no section is selected', () => {
    const topic = buildTopic();

    render(
      <TopicDetailsPanel
        selectedTopic={topic}
        selectedSection={null}
        locale="en"
        arabicSummary={topic.description_ar ?? ''}
        englishSummary={topic.description_en ?? ''}
        onArabicSummaryChange={jest.fn()}
        onEnglishSummaryChange={jest.fn()}
        onDescriptionUpdate={jest.fn()}
        isUpdatingDescription={false}
        sectionArabicSummary=""
        sectionEnglishSummary=""
        initialSectionArabicSummary=""
        initialSectionEnglishSummary=""
        onSectionArabicSummaryChange={jest.fn()}
        onSectionEnglishSummaryChange={jest.fn()}
        onSectionDescriptionUpdate={jest.fn()}
        isUpdatingSectionDescription={false}
      />
    );

    expect(mockMainTopicDetailsPanel).toHaveBeenCalledTimes(1);
    const props = mockMainTopicDetailsPanel.mock.calls[0]?.[0];
    expect(props).toBeDefined();
    if (props && typeof props === 'object') {
      expect((props as { selectedTopic: Topic }).selectedTopic).toEqual(topic);
      expect((props as { locale: string }).locale).toBe('en');
      expect((props as { arabicSummary: string }).arabicSummary).toBe(
        topic.description_ar
      );
      expect((props as { englishSummary: string }).englishSummary).toBe(
        topic.description_en
      );
      expect(
        typeof (props as { onDescriptionUpdate: () => void })
          .onDescriptionUpdate
      ).toBe('function');
    }
    expect(mockSectionDetailsPanel).not.toHaveBeenCalled();
  });

  it('renders SectionDetailsPanel when a section is selected', () => {
    const topic = buildTopic();
    const section = buildSection({ parent: topic.id });
    const handleSectionUpdate = jest.fn();

    render(
      <TopicDetailsPanel
        selectedTopic={topic}
        selectedSection={section}
        locale="en"
        arabicSummary={topic.description_ar ?? ''}
        englishSummary={topic.description_en ?? ''}
        onArabicSummaryChange={jest.fn()}
        onEnglishSummaryChange={jest.fn()}
        onDescriptionUpdate={jest.fn()}
        isUpdatingDescription={false}
        sectionArabicSummary="updated arabic"
        sectionEnglishSummary="updated english"
        initialSectionArabicSummary="initial arabic"
        initialSectionEnglishSummary="initial english"
        onSectionArabicSummaryChange={jest.fn()}
        onSectionEnglishSummaryChange={jest.fn()}
        onSectionDescriptionUpdate={handleSectionUpdate}
        isUpdatingSectionDescription={true}
      />
    );

    expect(mockSectionDetailsPanel).toHaveBeenCalledTimes(1);
    const props = mockSectionDetailsPanel.mock.calls[0]?.[0];
    expect(props).toBeDefined();
    if (props && typeof props === 'object') {
      expect((props as { selectedSection: Section }).selectedSection).toEqual(
        section
      );
      expect((props as { arabicSummary: string }).arabicSummary).toBe(
        'updated arabic'
      );
      expect((props as { englishSummary: string }).englishSummary).toBe(
        'updated english'
      );
      expect(
        (props as { initialArabicSummary: string }).initialArabicSummary
      ).toBe('initial arabic');
      expect(
        (props as { initialEnglishSummary: string }).initialEnglishSummary
      ).toBe('initial english');
      expect(
        (props as { onDescriptionUpdate: () => void }).onDescriptionUpdate
      ).toBe(handleSectionUpdate);
      expect(
        (props as { isUpdatingDescription: boolean }).isUpdatingDescription
      ).toBe(true);
    }
    expect(mockMainTopicDetailsPanel).not.toHaveBeenCalled();
  });
});
