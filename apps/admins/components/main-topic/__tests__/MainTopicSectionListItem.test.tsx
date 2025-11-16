import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import MainTopicSectionListItem from '../MainTopicSectionListItem';
import type { Section } from '@/lib/actions/section-actions';

let latestDropdownOpenChange: ((open: boolean) => void) | undefined;

jest.mock('@jindc/ui/components/dropdown-menu', () => ({
  DropdownMenu: ({
    children,
    onOpenChange,
  }: {
    children: React.ReactNode;
    onOpenChange: (open: boolean) => void;
  }) => {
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
  TooltipTrigger: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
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

const buildSection = (overrides: Partial<Section> = {}): Section => ({
  id: overrides.id ?? 'section-1',
  type: 'section',
  name_en: overrides.name_en ?? 'Population Demographics',
  name_ar: overrides.name_ar ?? 'التركيبة السكانية',
  description_en: overrides.description_en ?? 'English summary',
  description_ar: overrides.description_ar ?? 'Arabic summary',
  parent: overrides.parent ?? 'topic-1',
  children_count: overrides.children_count ?? 0,
  kpi_count: overrides.kpi_count ?? 0,
  has_metadata: overrides.has_metadata ?? false,
  created_at: overrides.created_at ?? '2024-01-01',
  updated_at: overrides.updated_at ?? '2024-01-01',
});

describe('MainTopicSectionListItem', () => {
  beforeEach(() => {
    currentLanguage = 'en';
  });

  it('renders section name', () => {
    const section = buildSection();
    render(<MainTopicSectionListItem section={section} />);

    expect(screen.getByText('Population Demographics')).toBeInTheDocument();
  });

  it('invokes onSelect when the item is clicked', () => {
    const section = buildSection();
    const onSelect = jest.fn();

    render(<MainTopicSectionListItem section={section} onSelect={onSelect} />);

    fireEvent.click(screen.getByText('Population Demographics'));
    expect(onSelect).toHaveBeenCalledWith(section);
  });

  it('supports keyboard selection', () => {
    const section = buildSection();
    const onSelect = jest.fn();

    render(<MainTopicSectionListItem section={section} onSelect={onSelect} />);
    const container = screen
      .getByText('Population Demographics')
      .closest('[role="button"]');

    container && fireEvent.keyDown(container, { key: 'Enter' });
    container && fireEvent.keyDown(container, { key: ' ' });

    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it('toggles open state when chevron is clicked', () => {
    const section = buildSection();
    const setIsOpen = jest.fn();

    render(
      <MainTopicSectionListItem
        section={section}
        setIsOpen={setIsOpen}
        isOpen={false}
      />
    );

    const toggleButton = screen.getByRole('button', { name: 'subTopics' });
    fireEvent.click(toggleButton);
    expect(setIsOpen).toHaveBeenCalledWith(true);
  });

  it('renders chevron up icon when already open', () => {
    const section = buildSection();

    render(
      <MainTopicSectionListItem
        section={section}
        isOpen
        setIsOpen={jest.fn()}
        onSelect={() => undefined}
      />
    );

    const toggleButton = screen.getByRole('button', { name: 'subTopics' });
    expect(toggleButton.querySelector('svg')).toHaveAttribute(
      'class',
      expect.stringContaining('chevron-up')
    );
  });

  it('invokes dropdown actions for add folder, edit, and delete', () => {
    const section = buildSection();
    const onAddFolder = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    render(
      <MainTopicSectionListItem
        section={section}
        onAddFolder={onAddFolder}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );

    fireEvent.click(screen.getByText('addFolder'));
    fireEvent.click(screen.getByText('editSubTopic'));
    fireEvent.click(screen.getByText('deleteSubTopic'));

    expect(onAddFolder).toHaveBeenCalledWith(section);
    expect(onEdit).toHaveBeenCalledWith(section);
    expect(onDelete).toHaveBeenCalledWith(section);
  });

  it('ignores keyboard activation when no select handler is provided', () => {
    const section = buildSection();

    render(<MainTopicSectionListItem section={section} />);

    const container = screen.getByText('Population Demographics').parentElement;
    expect(container).toBeTruthy();

    container && fireEvent.keyDown(container, { key: 'Enter' });
    container && fireEvent.keyDown(container, { key: ' ' });
  });

  it('renders Arabic name when locale is ar', () => {
    currentLanguage = 'ar';
    const section = buildSection({
      name_ar: 'قسم فرعي ذو اسم طويل للغاية يتجاوز الحد',
    });

    render(
      <MainTopicSectionListItem section={section} onSelect={() => undefined} />
    );

    const tooltip = screen.getByTestId('tooltip');
    expect(tooltip.textContent).toBe(section.name_ar);
    const inline = tooltip.previousElementSibling as HTMLElement;
    expect(inline.textContent).not.toEqual(section.name_ar);
  });

  it('applies active styling when selected', () => {
    const section = buildSection();
    render(
      <MainTopicSectionListItem
        section={section}
        isActive
        onSelect={() => undefined}
      />
    );

    const container = screen
      .getByText('Population Demographics')
      .closest('[role="button"]');
    expect(container?.className).toContain('bg-brand-primary');
  });

  it('uses neutral white icon color when active section is open', () => {
    const section = buildSection();

    render(
      <MainTopicSectionListItem
        section={section}
        isActive
        isOpen
        setIsOpen={jest.fn()}
        onSelect={() => undefined}
      />
    );

    const toggleButton = screen.getByRole('button', { name: 'subTopics' });
    const icon = toggleButton.querySelector('svg');
    expect(icon).toHaveAttribute('class', expect.stringContaining('text-neutral-white'));
  });

  it('renders short section names without tooltip', () => {
    const section = buildSection({ name_en: 'Economy' });
    render(
      <MainTopicSectionListItem section={section} onSelect={() => undefined} />
    );

    expect(screen.getByText('Economy')).toBeInTheDocument();
    expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
  });

  it('tracks dropdown open state changes', () => {
    const section = buildSection();
    render(<MainTopicSectionListItem section={section} />);

    expect(latestDropdownOpenChange).toBeDefined();
    act(() => latestDropdownOpenChange?.(true));
    act(() => latestDropdownOpenChange?.(false));
  });

  it('prevents propagation when dropdown trigger is clicked', () => {
    const section = buildSection();
    render(<MainTopicSectionListItem section={section} />);

    const triggerButton = screen.getByLabelText('More options');
    const clickEvent = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });
    const stopSpy = jest.spyOn(clickEvent, 'stopPropagation');
    triggerButton.dispatchEvent(clickEvent);
    expect(stopSpy).toHaveBeenCalled();
  });
});
