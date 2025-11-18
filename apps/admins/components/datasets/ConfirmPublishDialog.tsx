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

interface ConfirmPublishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataset: {
    id: string;
    titleAr: string;
    titleEn: string;
    isPublished: boolean;
  } | null;
  onConfirm?: (datasetId: string, isCurrentlyPublished: boolean) => void;
}

export default function ConfirmPublishDialog({
  open,
  onOpenChange,
  dataset,
  onConfirm,
}: ConfirmPublishDialogProps): React.ReactElement {
  const { t, i18n } = useTranslation('datasets');
  const isPublished = !!dataset?.isPublished;
  const displayName =
    dataset && i18n.language === 'ar' ? dataset.titleAr : dataset?.titleEn;

  const handleConfirm = () => {
    if (!dataset) return;
    onConfirm?.(dataset.id, dataset.isPublished);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-full gap-0 border-0 p-8 sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px]"
        showCloseButton={false}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="flex h-[3rem] flex-row justify-between border-b border-neutral-border-grey">
          <DialogTitle className="border-0 text-[1.25rem] font-medium text-brand-primary">
            {isPublished
              ? t('confirmUnpublishTitle', {
                  defaultValue: 'Unpublish Dataset',
                })
              : t('confirmPublishTitle', { defaultValue: 'Publish Dataset' })}
          </DialogTitle>
          <DialogClose className="flex cursor-pointer items-start justify-center">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="space-y-4 border-b border-neutral-border-grey py-6">
          <p className="text-sm text-neutral-rich-black">
            {isPublished
              ? t('confirmUnpublishMessage', {
                  defaultValue:
                    'Are you sure you want to unpublish this dataset? It will no longer be visible to the public.',
                  datasetName: displayName ?? '',
                })
              : t('confirmPublishMessage', {
                  defaultValue:
                    'Are you sure you want to publish this dataset? It will become visible to the public.',
                  datasetName: displayName ?? '',
                })}
          </p>
        </div>

        <div className="flex w-full flex-row justify-between pt-6">
          <Button
            onClick={handleConfirm}
            className="h-[2.5rem] w-[7rem] cursor-pointer bg-brand-primary text-neutral-white hover:bg-brand-primary/70"
          >
            {isPublished
              ? t('list.actions.unpublish', { defaultValue: 'Cancel publish' })
              : t('list.actions.publish', { defaultValue: 'Publish' })}
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            type="button"
            className="h-[2.5rem] w-[7rem] cursor-pointer bg-brand-primary-danger text-neutral-white hover:bg-brand-primary-danger/70"
          >
            {t('cancel', { defaultValue: 'Cancel' })}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
