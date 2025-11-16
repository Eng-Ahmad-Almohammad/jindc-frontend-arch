'use client';
import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogClose,
  DialogTitle,
  DialogDescription,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from '@jindc/ui/components/field';
import { Input } from '@jindc/ui/components/input';

export interface AddItemDialogProps {
  /**
   * Whether the dialog is open
   */
  open: boolean;
  /**
   * Callback when dialog open state changes
   */
  onOpenChange: (open: boolean) => void;
  /**
   * Dialog title
   */
  title: string;
  /**
   * Label for Arabic name input
   */
  arabicLabel: string;
  /**
   * Label for English name input
   */
  englishLabel: string;
  /**
   * Placeholder for Arabic name input
   */
  arabicPlaceholder?: string;
  /**
   * Placeholder for English name input
   */
  englishPlaceholder?: string;
  /**
   * Text for the primary action button (Add/Update)
   */
  actionButtonText: string;
  /**
   * Text for the Cancel button
   */
  cancelButtonText: string;
  /**
   * Callback when action button (Add/Update) is clicked
   * Receives arabicName and englishName as parameters
   */
  onAction: (arabicName: string, englishName: string) => void;
  /**
   * Callback when Cancel button is clicked
   */
  onCancel?: () => void;
  /**
   * Initial values for the form
   */
  initialValues?: {
    arabicName?: string;
    englishName?: string;
  };
  /**
   * Validation errors to display (from Zod flatten().fieldErrors)
   */
  errors?: {
    arabicName?: string[];
    englishName?: string[];
  };
  /**
   * Whether the form is submitting
   */
  isSubmitting?: boolean;
}

export default function AddItemDialog({
  open,
  onOpenChange,
  title,
  arabicLabel,
  englishLabel,
  arabicPlaceholder,
  englishPlaceholder,
  actionButtonText,
  cancelButtonText,
  onAction,
  onCancel,
  initialValues,
  errors,
  isSubmitting = false,
}: AddItemDialogProps): React.ReactElement {
  const [arabicName, setArabicName] = useState(initialValues?.arabicName || '');
  const [englishName, setEnglishName] = useState(
    initialValues?.englishName || ''
  );

  // Reset form when dialog opens/closes or initialValues change
  useEffect(() => {
    if (open) {
      setArabicName(initialValues?.arabicName || '');
      setEnglishName(initialValues?.englishName || '');
    }
  }, [open, initialValues]);

  const handleAction = () => {
    onAction(arabicName, englishName);
    // Form will be reset by parent component if needed
  };

  const handleCancel = () => {
    setArabicName(initialValues?.arabicName || '');
    setEnglishName(initialValues?.englishName || '');
    onCancel?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-full sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px] p-8 gap-0 border-0"
        showCloseButton={false}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogDescription className="sr-only" />
        {/* Dialog Header */}
        <DialogHeader className="flex flex-row h-[3rem] justify-between border-b border-neutral-border-grey">
          <DialogTitle className="text-[1.25rem] text-neutral-rich-black border-0 font-medium">
            {title}
          </DialogTitle>
          {/* Close Button */}
          <DialogClose className="flex items-start justify-center cursor-pointer">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        {/* Form Fields */}
        <div className="space-y-4 py-6 border-b border-neutral-border-grey">
          {/* Arabic Name Input */}
          <Field data-invalid={!!errors?.arabicName}>
            <FieldLabel htmlFor="arabic-name" className="text-brand-primary">
              {arabicLabel} <span className="text-red-500">*</span>
            </FieldLabel>
            <FieldContent>
              <Input
                id="arabic-name"
                type="text"
                value={arabicName}
                onChange={(e) => setArabicName(e.target.value)}
                placeholder={arabicPlaceholder}
                aria-invalid={!!errors?.arabicName}
                className="bg-neutral-white text-neutral-rich-black"
              />
              <FieldError
                errors={errors?.arabicName?.map((msg) => ({ message: msg }))}
              />
            </FieldContent>
          </Field>

          {/* English Name Input */}
          <Field data-invalid={!!errors?.englishName}>
            <FieldLabel htmlFor="english-name" className="text-brand-primary">
              {englishLabel} <span className="text-red-500">*</span>
            </FieldLabel>
            <FieldContent>
              <Input
                id="english-name"
                type="text"
                value={englishName}
                onChange={(e) => setEnglishName(e.target.value)}
                placeholder={englishPlaceholder}
                aria-invalid={!!errors?.englishName}
                className="bg-neutral-white text-neutral-rich-black"
              />
              <FieldError
                errors={errors?.englishName?.map((msg) => ({ message: msg }))}
              />
            </FieldContent>
          </Field>
        </div>

        {/* Dialog Footer with Buttons */}
        <div className="flex flex-row justify-between w-full pt-6">
          <Button
            onClick={handleAction}
            disabled={isSubmitting}
            className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary hover:bg-brand-primary/70 text-neutral-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {actionButtonText}
          </Button>
          <Button
            onClick={handleCancel}
            disabled={isSubmitting}
            className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary-danger hover:bg-brand-primary-danger/70 text-neutral-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelButtonText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
