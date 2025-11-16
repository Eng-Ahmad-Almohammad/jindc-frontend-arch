import { fireEvent, render, screen } from '@testing-library/react';
import IconSelector from '../IconSelector';
import React from 'react';

let latestIconPickerProps: any = null;

jest.mock('@/components/IconPicker', () => ({
  __esModule: true,
  default: (props: any) => {
    latestIconPickerProps = props;
    return (
      <div>
        <button onClick={() => props.onSelect('activity')} data-testid="icon-picker-select">
          pick-activity
        </button>
      </div>
    );
  },
}));

jest.mock('@jindc/ui/components/tooltip', () => ({
  Tooltip: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="tooltip-wrapper">{children}</div>
  ),
  TooltipTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="tooltip-content">{children}</div>
  ),
}));

jest.mock('lucide-react', () => {
  const React = require('react');
  const createIcon = (testId: string) =>
    React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement>>((props, ref) => (
      <svg data-testid={testId} ref={ref} {...props} />
    ));

  return {
    __esModule: true,
    SquarePen: createIcon('square-pen-icon'),
    Trash2: createIcon('trash-icon'),
    CheckCircle2: createIcon('check-circle-icon'),
    X: createIcon('x-icon'),
    Activity: createIcon('activity-icon'),
  };
});

const originalWarn = console.warn;

beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation((...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes(
        'Missing `Description` or `aria-describedby={undefined}` for {DialogContent}'
      )
    ) {
      return;
    }

    originalWarn(...args);
  });
});

afterAll(() => {
  (console.warn as jest.MockInstance<typeof console.warn>).mockRestore();
});

describe('IconSelector', () => {
  const onIconChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    latestIconPickerProps = null;
  });

  const renderSelector = (props?: Partial<React.ComponentProps<typeof IconSelector>>) =>
    render(
      <IconSelector
        label="Icon"
        selectedIcon={null}
        onIconChange={onIconChange}
        {...props}
      />
    );

  it('opens the icon picker and selects an icon', () => {
    renderSelector();

    fireEvent.click(screen.getByRole('button', { name: 'selectIcon' }));
    expect(latestIconPickerProps).toBeTruthy();

    fireEvent.click(screen.getByTestId('icon-picker-select'));
    expect(onIconChange).toHaveBeenCalledWith('activity');
  });

  it('renders selected icon state and allows removal', () => {
    renderSelector({ selectedIcon: 'activity' });

    expect(screen.getByText('activity')).toBeInTheDocument();

    const removeButton = screen.getByTestId('trash-icon').closest('button');
    expect(removeButton).toBeTruthy();
    if (removeButton) {
      fireEvent.click(removeButton);
    }

    expect(onIconChange).toHaveBeenCalledWith(null);
  });

  it('opens picker via edit button when icon already selected', () => {
    renderSelector({ selectedIcon: 'activity' });

    const editButton = screen.getByTestId('square-pen-icon').closest('button');
    expect(editButton).toBeTruthy();
    editButton && fireEvent.click(editButton);
    expect(latestIconPickerProps?.defaultSelected).toBe('activity');

    fireEvent.click(screen.getByTestId('icon-picker-select'));
    expect(onIconChange).toHaveBeenCalledWith('activity');
  });

  it('shows truncated label with tooltip for long icon names', () => {
    const longName = 'a-very-lengthy-icon-name-that-exceeds-limit';
    renderSelector({ selectedIcon: longName });
 
    const tooltipWrapper = screen.getByTestId('tooltip-wrapper');
    const inlineText = tooltipWrapper.querySelector('span') as HTMLElement;
    expect(inlineText.textContent).not.toEqual(longName);
    const tooltipContent = screen.getByTestId('tooltip-content');
    expect(tooltipContent.textContent).toBe(longName);
  });

  it('renders error message below the selector', () => {
    renderSelector({ error: 'Icon required' });
    expect(screen.getByText('Icon required')).toBeInTheDocument();
  });

  it('disables interactions when disabled flag is set', () => {
    renderSelector({ selectedIcon: 'activity', disabled: true });

    const disabledEdit = screen.getByTestId('square-pen-icon').closest('button');
    disabledEdit && fireEvent.click(disabledEdit);
    expect(latestIconPickerProps).toBeNull();

    const disabledRemove = screen.getByTestId('trash-icon').closest('button');
    disabledRemove && fireEvent.click(disabledRemove);
    expect(onIconChange).not.toHaveBeenCalled();
  });
});
