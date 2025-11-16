import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import MainTopicsSlider from '../MainTopicsSlider';
import type { Topic } from '@/lib/actions/topic-actions';

type EmblaProps = {
  cardsPerSlide: number;
  data: React.ReactNode[];
};

const renderTracker = {
  lastEmblaProps: null as EmblaProps | null,
  lastCardProps: [] as Array<{
    topicId: string;
    isActive: boolean;
  }>,
};

jest.mock('@jindc/ui/components/spinner', () => ({
  Spinner: (props: { className?: string }) => (
    <div data-testid="spinner" className={props.className} />
  ),
}));

jest.mock('@jindc/ui/components/slider', () => ({
  __esModule: true,
  default: (props: EmblaProps) => {
    renderTracker.lastEmblaProps = props;
    return <div data-testid="embla">{props.data}</div>;
  },
}));

type MockMainTopicCardProps = {
  topic: Topic;
  isActive: boolean;
  onSelect: (topic: Topic) => void;
  onEdit: (topic: Topic) => void;
  onDelete: (topic: Topic) => void;
};

jest.mock('../MainTopicCard', () => ({
  __esModule: true,
  default: ({ topic, isActive, onSelect }: MockMainTopicCardProps) => {
    renderTracker.lastCardProps.push({ topicId: topic.id, isActive });
    return (
      <button
        type="button"
        data-testid={`topic-card-${topic.id}`}
        data-active={isActive}
        onClick={() => onSelect(topic)}
      >
        {topic.name_en}
      </button>
    );
  },
}));

describe('MainTopicsSlider', () => {
  beforeEach(() => {
    renderTracker.lastEmblaProps = null;
    renderTracker.lastCardProps = [];
  });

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

  it('shows spinner while loading', () => {
    render(
      <MainTopicsSlider
        topics={[]}
        isLoading
        selectedTopic={null}
        onTopicSelect={jest.fn()}
        onTopicEdit={jest.fn()}
        onTopicDelete={jest.fn()}
      />
    );

    expect(screen.getByTestId('spinner')).toBeInTheDocument();
    expect(screen.queryByText('noMainTopics')).not.toBeInTheDocument();
    expect(screen.queryByTestId('embla')).not.toBeInTheDocument();
  });

  it('shows empty state when there are no topics', () => {
    render(
      <MainTopicsSlider
        topics={[]}
        isLoading={false}
        selectedTopic={null}
        onTopicSelect={jest.fn()}
        onTopicEdit={jest.fn()}
        onTopicDelete={jest.fn()}
      />
    );

    expect(screen.getByText('noMainTopics')).toBeInTheDocument();
    expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
    expect(screen.queryByTestId('embla')).not.toBeInTheDocument();
  });

  it('renders topics in Embla slider and handles selection', () => {
    const topics = [
      buildTopic({ id: 'topic-1', name_en: 'Economy' }),
      buildTopic({ id: 'topic-2', name_en: 'Education' }),
    ];
    const handleSelect = jest.fn();

    render(
      <MainTopicsSlider
        topics={topics}
        isLoading={false}
        selectedTopic={topics[1]}
        onTopicSelect={handleSelect}
        onTopicEdit={jest.fn()}
        onTopicDelete={jest.fn()}
      />
    );

    expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
    expect(screen.queryByText('noMainTopics')).not.toBeInTheDocument();
    expect(screen.getByTestId('embla')).toBeInTheDocument();

    expect(renderTracker.lastEmblaProps?.cardsPerSlide).toBe(7);
    expect(renderTracker.lastEmblaProps?.data).toHaveLength(2);

    const [firstCardState, secondCardState] = renderTracker.lastCardProps;
    expect(firstCardState).toEqual({ topicId: 'topic-1', isActive: false });
    expect(secondCardState).toEqual({ topicId: 'topic-2', isActive: true });

    fireEvent.click(screen.getByTestId('topic-card-topic-1'));
    expect(handleSelect).toHaveBeenCalledWith(topics[0]);
  });
});
