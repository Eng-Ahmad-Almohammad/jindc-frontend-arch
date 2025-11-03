'use client';
import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogClose,
  DialogTitle,
} from '@jindc/ui/components/dialog';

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
   * Text for the Add button
   */
  addButtonText: string;
  /**
   * Text for the Cancel button
   */
  cancelButtonText: string;
  /**
   * Callback when Add button is clicked
   * Receives arabicName and englishName as parameters
   */
  onAdd: (arabicName: string, englishName: string) => void;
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
}

export default function AddItemDialog({
  open,
  onOpenChange,
  title,
  arabicLabel,
  englishLabel,
  arabicPlaceholder,
  englishPlaceholder,
  addButtonText,
  cancelButtonText,
  onAdd,
  onCancel,
  initialValues,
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

  const handleAdd = () => {
    onAdd(arabicName, englishName);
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
          <div className="space-y-2">
            <label
              htmlFor="arabic-name"
              className={`text-sm font-medium block text-brand-primary`}
            >
              {arabicLabel}
            </label>
            <input
              id="arabic-name"
              type="text"
              value={arabicName}
              onChange={(e) => setArabicName(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-border-grey rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent bg-neutral-white text-neutral-rich-black"
              placeholder={arabicPlaceholder}
            />
          </div>

          {/* English Name Input */}
          <div className="space-y-2 ">
            <label
              htmlFor="english-name"
              className={`text-sm font-medium block text-brand-primary`}
            >
              {englishLabel}
            </label>
            <input
              id="english-name"
              type="text"
              value={englishName}
              onChange={(e) => setEnglishName(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-border-grey rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent bg-neutral-white text-neutral-rich-black"
              placeholder={englishPlaceholder}
            />
          </div>
        </div>

        {/* Dialog Footer with Buttons */}
        <div className="flex flex-row justify-between w-full pt-6">
          <button
            onClick={handleAdd}
            className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary hover:bg-brand-steel text-neutral-white px-4 py-2 rounded-md transition-colors duration-200 font-medium"
          >
            {addButtonText}
          </button>
          <button
            onClick={handleCancel}
            type="button"
            className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary-danger hover:opacity-90 text-neutral-white px-4 py-2 rounded-md transition-colors duration-200 font-medium"
          >
            {cancelButtonText}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
