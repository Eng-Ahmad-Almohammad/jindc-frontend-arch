import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import MainTopicListItem from '../MainTopicListItem';
import type { Topic } from '@/lib/actions/topic-actions';

let latestDropdownOpenChange: ((open: boolean) => void) | undefined;

jest.mock('@jindc/ui/components/dropdown-menu', () => ({
  DropdownMenu: ({ children, onOpenChange }: { children: React.ReactNode; onOpenChange: (open: boolean) => void }) => {
    latestDropdownOpenChange = onOpenChange;
    return <div data-testid="dropdown-menu">{children}</div>;
  },
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-trigger">{children}</div>
  ),
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-content">{children}</div>
  ),
  DropdownMenuItem: ({
    children,
    onSelect,
  }: {
    children: React.ReactNode;
    onSelect?: (event: { preventDefault: () => void }) => void;
  }) => (
    <button
      type="button"
      onClick={() => onSelect?.({ preventDefault: () => undefined })}
    >
      {children}
    </button>
  ),
}));

jest.mock('@jindc/ui/components/tooltip', () => ({
  Tooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="tooltip">{children}</div>
  ),
}));

let currentLanguage = 'en';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: currentLanguage },
  }),
}));

const buildTopic = (overrides: Partial<Topic> = {}): Topic => ({
  id: overrides.id ?? 'topic-1',
  type: 'topic',
  name_en: overrides.name_en ?? 'National Statistics Overview',
  name_ar: overrides.name_ar ?? 'نظرة عامة على الإحصاءات الوطنية',
  description_en: overrides.description_en ?? null,
  description_ar: overrides.description_ar ?? null,
  parent: null,
  children_count: overrides.children_count ?? 3,
  kpi_count: overrides.kpi_count ?? 0,
  has_metadata: overrides.has_metadata ?? false,
  created_at: overrides.created_at ?? '2024-01-01',
  updated_at: overrides.updated_at ?? '2024-01-01',
});

describe('MainTopicListItem', () => {
  beforeEach(() => {
    currentLanguage = 'en';
  });

  it('renders topic name and children count', () => {
    const topic = buildTopic();

    render(<MainTopicListItem topic={topic} isActive />);

    expect(screen.getByText(String(topic.children_count))).toBeInTheDocument();
    expect(screen.getByText('National Statistics Overview')).toBeInTheDocument();
  });

  it('calls onSelect when card is clicked', () => {
    const topic = buildTopic();
    const onSelect = jest.fn();

    render(<MainTopicListItem topic={topic} onSelect={onSelect} />);

    fireEvent.click(screen.getByText('National Statistics Overview'));
    expect(onSelect).toHaveBeenCalledWith(topic);
  });

  it('supports keyboard selection with Enter and Space', () => {
    const topic = buildTopic();
    const onSelect = jest.fn();

    render(<MainTopicListItem topic={topic} onSelect={onSelect} />);
    const container = screen.getByText('National Statistics Overview').closest('[role="button"]');
    expect(container).toBeTruthy();

    container && fireEvent.keyDown(container, { key: 'Enter' });
    container && fireEvent.keyDown(container, { key: ' ' });

    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it('toggles sections open state without triggering select', () => {
    const topic = buildTopic();
    const onSelect = jest.fn();
    const setIsOpen = jest.fn();

    render(
      <MainTopicListItem
        topic={topic}
        onSelect={onSelect}
        isOpen={false}
        setIsOpen={setIsOpen}
      />
    );

    const toggleButton = screen.getByRole('button', { name: 'subTopics' });
    fireEvent.click(toggleButton);

    expect(setIsOpen).toHaveBeenCalledWith(true);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('closes sections when already open', () => {
    const topic = buildTopic();
    const setIsOpen = jest.fn();

    render(
      <MainTopicListItem
        topic={topic}
        isOpen
        setIsOpen={setIsOpen}
        onSelect={() => undefined}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'subTopics' }));
    expect(setIsOpen).toHaveBeenCalledWith(false);
  });

  it('updates open state when dropdown menu toggles', () => {
    const topic = buildTopic();
    render(<MainTopicListItem topic={topic} />);

    expect(latestDropdownOpenChange).toBeDefined();
    act(() => latestDropdownOpenChange?.(true));
    act(() => latestDropdownOpenChange?.(false));
  });

  it('prevents propagation when more options trigger is clicked', () => {
    const topic = buildTopic();
    render(<MainTopicListItem topic={topic} />);

    const triggerButton = screen.getByLabelText('More options');
    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
    const stopSpy = jest.spyOn(clickEvent, 'stopPropagation');
    triggerButton.dispatchEvent(clickEvent);
    expect(stopSpy).toHaveBeenCalled();
  });

  it('invokes dropdown actions for add, edit, and delete', () => {
    const topic = buildTopic();
    const onAdd = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    render(
      <MainTopicListItem
        topic={topic}
        onAdd={onAdd}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );

    fireEvent.click(screen.getByText('addSubTopic'));
    fireEvent.click(screen.getByText('editSubTopic'));
    fireEvent.click(screen.getByText('deleteSubTopic'));

    expect(onAdd).toHaveBeenCalledWith(topic);
    expect(onEdit).toHaveBeenCalledWith(topic);
    expect(onDelete).toHaveBeenCalledWith(topic);
  });

  it('uses Arabic name when language is ar', () => {
    currentLanguage = 'ar';
    const topic = buildTopic({
      name_ar: 'عنوان عربي طويل للغاية يتجاوز الحد',
    });

    render(<MainTopicListItem topic={topic} onSelect={() => undefined} />);

    const tooltip = screen.getByTestId('tooltip');
    expect(tooltip.textContent).toBe(topic.name_ar);
    const inline = tooltip.previousElementSibling as HTMLElement;
    expect(inline.textContent).not.toEqual(topic.name_ar);
  });

  it('does nothing on keyboard events when onSelect is not provided', () => {
    const topic = buildTopic();

    render(<MainTopicListItem topic={topic} />);

    const textSpan = screen.getByText('National Statistics Overview');
    const container = textSpan.closest('div')?.parentElement as HTMLElement | null;
    expect(container).not.toBeNull();

    container && fireEvent.keyDown(container, { key: 'Enter' });
    container && fireEvent.keyDown(container, { key: ' ' });
  });

  it('renders tooltip content for long English names', () => {
    const topic = buildTopic({
      name_en: 'An exceptionally verbose topic title that needs truncation',
    });

    render(<MainTopicListItem topic={topic} onSelect={() => undefined} />);

    const tooltip = screen.getByTestId('tooltip');
    expect(tooltip.textContent).toBe(topic.name_en);
    const inline = tooltip.previousElementSibling as HTMLElement;
    expect(inline.textContent).not.toEqual(topic.name_en);
  });

  it('falls back to empty string when topic name is missing', () => {
    const topic = buildTopic();
    const namelessTopic = {
      ...topic,
      name_en: undefined as unknown as string,
      name_ar: undefined as unknown as string,
    };

    render(<MainTopicListItem topic={namelessTopic} onSelect={() => undefined} />);

    const inline = document.querySelector(
      'span.text-sm.font-medium.truncate.text-brand-primary'
    ) as HTMLElement | null;

    expect(inline).not.toBeNull();
    expect(inline?.textContent).toBe('');
  });

  it('applies active styling when selected', () => {
    const topic = buildTopic();
    render(<MainTopicListItem topic={topic} isActive onSelect={() => undefined} />);

    const container = screen.getByText('National Statistics Overview').closest('[role="button"]');
    expect(container?.className).toContain('bg-blue-100');
  });
});
