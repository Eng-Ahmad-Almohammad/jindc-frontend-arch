import { fireEvent, render, screen } from '@testing-library/react';
import MainTopicCard from '../MainTopicCard';
import React from 'react';
import type { Topic } from '@/lib/actions/topic-actions';

jest.mock('@jindc/ui/components/tooltip', () => ({
  Tooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipContent: ({ children }: { children: React.ReactNode }) => <div data-testid="tooltip">{children}</div>,
}));

const buildTopic = (overrides: Partial<Topic> = {}): Topic => ({
  id: overrides.id ?? 'topic-7',
  type: 'topic',
  name_en: overrides.name_en ?? 'Economic Growth',
  name_ar: overrides.name_ar ?? 'النمو الاقتصادي',
  description_en: overrides.description_en ?? null,
  description_ar: overrides.description_ar ?? null,
  parent: overrides.parent ?? null,
  children_count: overrides.children_count ?? 3,
  kpi_count: overrides.kpi_count ?? 0,
  has_metadata: overrides.has_metadata ?? false,
  created_at: overrides.created_at ?? '',
  updated_at: overrides.updated_at ?? '',
});

describe('MainTopicCard', () => {
  it('calls onSelect when the card is clicked', () => {
    const topic = buildTopic();
    const onSelect = jest.fn();

    render(<MainTopicCard topic={topic} onSelect={onSelect} />);

    fireEvent.click(screen.getByText('النمو الاقتصادي'));

    expect(onSelect).toHaveBeenCalledWith(topic);
  });

  it('triggers edit and delete handlers without invoking select', () => {
    const topic = buildTopic();
    const onSelect = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    render(
      <MainTopicCard
        topic={topic}
        onSelect={onSelect}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );

    fireEvent.click(screen.getByLabelText('Edit topic'));
    fireEvent.click(screen.getByLabelText('Delete topic'));

    expect(onEdit).toHaveBeenCalledWith(topic);
    expect(onDelete).toHaveBeenCalledWith(topic);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('applies active styling when isActive is true', () => {
    const topic = buildTopic();
    render(<MainTopicCard topic={topic} isActive />);

    const count = screen.getByText(String(topic.children_count));
    expect(count.className).toContain('text-neutral-white');
  });

  it('renders full names without tooltip when length below threshold', () => {
    const topic = buildTopic({ name_ar: 'قصير', name_en: 'Short title' });
    render(<MainTopicCard topic={topic} />);

    expect(screen.getByText('قصير')).toBeInTheDocument();
    expect(screen.getByText('Short title')).toBeInTheDocument();
    expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
  });

  it('renders truncated tooltips for long names', () => {
    const topic = buildTopic({
      name_ar: 'اسم عربي طويل للغاية يتجاوز الحد المسموح',
      name_en: 'An extremely long English topic name to trigger tooltip',
    });

    render(<MainTopicCard topic={topic} />);

    const tooltipContents = screen.getAllByTestId('tooltip');
    expect(tooltipContents[0].textContent).toBe(topic.name_ar);
    expect(tooltipContents[1].textContent).toBe(topic.name_en);

    const arabicInline = tooltipContents[0].previousElementSibling as HTMLElement;
    const englishInline = tooltipContents[1].previousElementSibling as HTMLElement;
    expect(arabicInline.textContent).not.toEqual(topic.name_ar);
    expect(englishInline.textContent).not.toEqual(topic.name_en);
  });

  it('responds to hover events on truncated names', () => {
    const topic = buildTopic({
      name_ar: 'اسم عربي طويل للغاية يتجاوز الحد المسموح',
      name_en: 'An extremely long English topic name to trigger tooltip',
    });

    render(<MainTopicCard topic={topic} />);

    const arabicInline = screen.getAllByTestId('tooltip')[0]
      .previousElementSibling as HTMLElement;
    const englishInline = screen.getAllByTestId('tooltip')[1]
      .previousElementSibling as HTMLElement;

    fireEvent.mouseEnter(arabicInline);
    fireEvent.mouseLeave(arabicInline);
    fireEvent.mouseEnter(englishInline);
    fireEvent.mouseLeave(englishInline);
  });
});
