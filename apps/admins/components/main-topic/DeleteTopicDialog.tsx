'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogClose,
  DialogTitle,
} from '@jindc/ui/components/dialog';
import { useDeleteTopic } from '@/lib/hooks/topics/useDeleteTopic';
import type { Topic } from '@/lib/actions/topic-actions';
import { Button } from '@jindc/ui/components/button';
import { useLoadingOverlay } from '@jindc/ui/components/loading-overlay-provider';

interface DeleteTopicDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topic: Topic | null;
  onSuccess?: () => void;
}

export default function DeleteTopicDialog({
  open,
  onOpenChange,
  topic,
  onSuccess,
}: DeleteTopicDialogProps) {
  const { t, i18n } = useTranslation('topics');

  const deleteMutation = useDeleteTopic({
    onSuccess: () => {
      onSuccess?.();
      onOpenChange(false);
    },
  });

  const { showLoading, hideLoading } = useLoadingOverlay();

  useEffect(() => {
    if (deleteMutation.isPending) {
      showLoading({ spinnerClassName: 'text-brand-primary-danger' });
      return () => {
        hideLoading();
      };
    }

    return undefined;
  }, [deleteMutation.isPending, showLoading, hideLoading]);

  const handleDelete = () => {
    if (!topic) return;
    deleteMutation.mutate(topic.id);
  };

  const displayName =
    topic && i18n.language === 'ar' ? topic.name_ar : topic?.name_en;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="w-full sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px] p-8 gap-0 border-0"
          showCloseButton={false}
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Dialog Header */}
          <DialogHeader className="flex flex-row h-[3rem] justify-between border-b border-neutral-border-grey">
            <DialogTitle className="text-[1.25rem] text-brand-primary-danger border-0 font-medium">
              {t('deleteTopicTitle', {
                defaultValue: 'Delete Topic',
              })}
            </DialogTitle>
            {/* Close Button */}
            <DialogClose className="flex items-start justify-center cursor-pointer">
              <X className="h-6 w-6" />
              <span className="sr-only">Close</span>
            </DialogClose>
          </DialogHeader>

          {/* Warning Message */}
          <div className="space-y-4 py-6 border-b border-neutral-border-grey">
            <p className="text-sm text-neutral-rich-black">
              {t('deleteTopicMessage', {
                defaultValue:
                  'Are you sure you want to delete this topic? This action will permanently delete the topic and all its children (sections, folders, and related data). This action cannot be undone.',
                topicName: displayName,
              })}
            </p>
          </div>

          {/* Dialog Footer with Buttons */}
          <div className="flex flex-row justify-between w-full pt-6">
            <Button
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary-danger hover:bg-brand-primary-danger/70 text-neutral-white"
            >
              {deleteMutation.isPending
                ? t('deleting', { defaultValue: 'Deleting...' })
                : t('confirmDelete', { defaultValue: 'Delete' })}
            </Button>
            <Button
              onClick={() => onOpenChange(false)}
              type="button"
              disabled={deleteMutation.isPending}
              className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary hover:bg-brand-primary/70 text-neutral-white"
            >
              {t('cancel', { defaultValue: 'Cancel' })}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
