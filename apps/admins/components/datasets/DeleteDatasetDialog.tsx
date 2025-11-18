'use client';

import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogClose,
  DialogTitle,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';

export interface DeleteDatasetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataset: {
    id: string;
    titleAr: string;
    titleEn: string;
  } | null;
  onConfirm?: (datasetId: string) => void;
}

export default function DeleteDatasetDialog({
  open,
  onOpenChange,
  dataset,
  onConfirm,
}: DeleteDatasetDialogProps): React.ReactElement {
  const { t, i18n } = useTranslation('datasets');
  const displayName =
    dataset && i18n.language === 'ar' ? dataset.titleAr : dataset?.titleEn;

  const handleDelete = () => {
    if (!dataset) return;
    onConfirm?.(dataset.id);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-full gap-0 border-0 p-8 sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px]"
        showCloseButton={false}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="flex h-[3rem] flex-row justify-between border-b border-neutral-border-grey">
          <DialogTitle className="border-0 text-[1.25rem] font-medium text-brand-primary-danger">
            {t('deleteDatasetTitle', { defaultValue: 'Delete Dataset' })}
          </DialogTitle>
          <DialogClose className="flex cursor-pointer items-start justify-center">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="space-y-4 border-b border-neutral-border-grey py-6">
          <p className="text-sm text-neutral-rich-black">
            {t('deleteDatasetMessage', {
              defaultValue:
                'Are you sure you want to delete this dataset? This action will permanently delete the dataset and related data. This action cannot be undone.',
              datasetName: displayName ?? '',
            })}
          </p>
        </div>

        <div className="flex w-full flex-row justify-between pt-6">
          <Button
            onClick={handleDelete}
            className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary-danger text-neutral-white hover:bg-brand-primary-danger/70"
          >
            {t('confirmDelete', { defaultValue: 'Delete' })}
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            type="button"
            className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary text-neutral-white hover:bg-brand-primary/70"
          >
            {t('cancel', { defaultValue: 'Cancel' })}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

