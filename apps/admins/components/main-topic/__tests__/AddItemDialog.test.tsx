import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import AddItemDialog, { AddItemDialogProps } from '../AddItemDialog';

describe('AddItemDialog', () => {
  const baseProps: AddItemDialogProps = {
    open: true,
    onOpenChange: jest.fn(),
    title: 'addNewMainTopic',
    arabicLabel: 'arabicName',
    englishLabel: 'englishName',
    actionButtonText: 'add',
    cancelButtonText: 'cancel',
    onAction: jest.fn(),
    arabicPlaceholder: 'Arabic placeholder',
    englishPlaceholder: 'English placeholder',
  };

  beforeEach(() => {
    baseProps.onOpenChange.mockReset();
    baseProps.onAction.mockReset();
  });

  it('renders inputs with initial values when open', () => {
    render(
      <AddItemDialog
        {...baseProps}
        initialValues={{ arabicName: 'عربي', englishName: 'English' }}
      />
    );

    expect(screen.getByLabelText(/arabicName/)).toHaveValue('عربي');
    expect(screen.getByLabelText(/englishName/)).toHaveValue('English');
    expect(screen.getByPlaceholderText('Arabic placeholder')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('English placeholder')).toBeInTheDocument();
  });

  it('calls onAction with current values when action button is clicked', () => {
    render(<AddItemDialog {...baseProps} />);

    fireEvent.change(screen.getByLabelText(/arabicName/), {
      target: { value: 'القيمة العربية' },
    });
    fireEvent.change(screen.getByLabelText(/englishName/), {
      target: { value: 'New English' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'add' }));
    expect(baseProps.onAction).toHaveBeenCalledWith('القيمة العربية', 'New English');
  });

  it('resets values and closes when cancel is clicked', () => {
    const onCancel = jest.fn();

    render(
      <AddItemDialog
        {...baseProps}
        initialValues={{ arabicName: '', englishName: '' }}
        onCancel={onCancel}
      />
    );

    fireEvent.change(screen.getByLabelText(/arabicName/), {
      target: { value: 'Temporary' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'cancel' }));

    expect(onCancel).toHaveBeenCalled();
    expect(baseProps.onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByLabelText(/arabicName/)).toHaveValue('');
  });

  it('shows validation messages when provided via props', () => {
    render(
      <AddItemDialog
        {...baseProps}
        errors={{ arabicName: ['Required'], englishName: ['Too long'] }}
      />
    );

    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(screen.getByText('Too long')).toBeInTheDocument();
  });

  it('disables buttons when submitting', () => {
    render(<AddItemDialog {...baseProps} isSubmitting />);

    const actionButton = screen.getByRole('button', { name: 'add' });
    const cancelButton = screen.getByRole('button', { name: 'cancel' });

    expect(actionButton).toBeDisabled();
    expect(cancelButton).toBeDisabled();
  });

  it('resets input values when dialog is reopened', () => {
    const { rerender } = render(
      <AddItemDialog
        {...baseProps}
        open
        initialValues={{ arabicName: 'مبدئي', englishName: 'Initial' }}
      />
    );

    fireEvent.change(screen.getByLabelText(/arabicName/), {
      target: { value: 'معدل' },
    });

    rerender(
      <AddItemDialog
        {...baseProps}
        open={false}
        initialValues={{ arabicName: 'مبدئي', englishName: 'Initial' }}
      />
    );

    rerender(
      <AddItemDialog
        {...baseProps}
        open
        initialValues={{ arabicName: 'مبدئي', englishName: 'Initial' }}
      />
    );

    expect(screen.getByLabelText(/arabicName/)).toHaveValue('مبدئي');
  });

  it('invokes onOpenChange when close icon is clicked', () => {
    render(<AddItemDialog {...baseProps} />);

    fireEvent.click(screen.getByText('Close'));
    expect(baseProps.onOpenChange).toHaveBeenCalledWith(false);
  });
});
