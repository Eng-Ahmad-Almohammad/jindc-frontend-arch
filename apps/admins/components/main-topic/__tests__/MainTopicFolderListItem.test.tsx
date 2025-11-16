import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import MainTopicFolderListItem from '../MainTopicFolderListItem';
import type { ContentTreeFolder } from '@/lib/actions/content-tree-actions';

let latestOpenChange: ((open: boolean) => void) | undefined;

jest.mock('@jindc/ui/components/dropdown-menu', () => ({
  DropdownMenu: ({ children, onOpenChange }: { children: React.ReactNode; onOpenChange: (open: boolean) => void }) => {
    latestOpenChange = onOpenChange;
    return <div data-testid="dropdown-menu">{children}</div>;
  },
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-trigger">{children}</div>
  ),
  DropdownMenuContent: ({
    children,
  }: {
    children: React.ReactNode;
  }) => <div data-testid="dropdown-content">{children}</div>,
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

const buildFolder = (overrides: Partial<ContentTreeFolder> = {}): ContentTreeFolder => ({
  id: overrides.id ?? 'folder-1',
  name_en: overrides.name_en ?? 'Household Survey Dataset',
  name_ar: overrides.name_ar ?? 'مجموعة بيانات مسح الأسر',
  description_en: overrides.description_en ?? null,
  description_ar: overrides.description_ar ?? null,
  datasets: overrides.datasets ?? [],
});

describe('MainTopicFolderListItem', () => {
  beforeEach(() => {
    currentLanguage = 'en';
  });

  it('renders folder name', () => {
    const folder = buildFolder();
    render(<MainTopicFolderListItem folder={folder} />);

    expect(screen.getByText('Household Survey Dataset')).toBeInTheDocument();
  });

  it('invokes edit and delete callbacks via dropdown items', () => {
    const folder = buildFolder();
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    render(
      <MainTopicFolderListItem folder={folder} onEdit={onEdit} onDelete={onDelete} />
    );

    fireEvent.click(screen.getByText('editFolder'));
    fireEvent.click(screen.getByText('deleteFolder'));

    expect(onEdit).toHaveBeenCalledWith(folder);
    expect(onDelete).toHaveBeenCalledWith(folder);
  });

  it('shows tooltip when name exceeds maximum length', () => {
    const folder = buildFolder({
      name_en: 'A folder with an extraordinarily descriptive English title',
    });

    render(<MainTopicFolderListItem folder={folder} />);

    const tooltip = screen.getByTestId('tooltip');
    expect(tooltip.textContent).toBe(folder.name_en);
    const inline = tooltip.previousElementSibling as HTMLElement;
    expect(inline.textContent).not.toEqual(folder.name_en);
  });

  it('renders short names without tooltip', () => {
    const folder = buildFolder({ name_en: 'Summary' });

    render(<MainTopicFolderListItem folder={folder} />);

    expect(screen.getByText('Summary')).toBeInTheDocument();
    expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
  });

  it('uses Arabic name when locale is set to ar', () => {
    currentLanguage = 'ar';
    const folder = buildFolder({
      name_ar: 'اسم مجلد طويل للغاية يتجاوز القيود',
    });

    render(<MainTopicFolderListItem folder={folder} />);

    const tooltip = screen.getByTestId('tooltip');
    expect(tooltip.textContent).toBe(folder.name_ar);
    const inline = tooltip.previousElementSibling as HTMLElement;
    expect(inline.textContent).not.toEqual(folder.name_ar);
  });

  it('updates local open state when dropdown toggles', () => {
    const folder = buildFolder();
    render(<MainTopicFolderListItem folder={folder} />);

    expect(latestOpenChange).toBeDefined();
    act(() => latestOpenChange?.(true));
    act(() => latestOpenChange?.(false));
  });

  it('prevents propagation when menu trigger is clicked', () => {
    const folder = buildFolder();
    render(<MainTopicFolderListItem folder={folder} />);

    const triggerButton = screen.getByLabelText('More options');
    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
    const stopSpy = jest.spyOn(clickEvent, 'stopPropagation');
    triggerButton.dispatchEvent(clickEvent);
    expect(stopSpy).toHaveBeenCalled();
  });
});
