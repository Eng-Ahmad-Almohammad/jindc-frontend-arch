'use client';

import React, { useState, useEffect } from 'react';
import { FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@jindc/ui/components/button';
import { Badge } from '@jindc/ui/components/badge';
import {
  Field,
  FieldLabel,
  FieldGroup,
  FieldSet,
  FieldLegend,
} from '@jindc/ui/components/field';
import { Textarea } from '@jindc/ui/components/textarea';
import FileUploader from './FileUploader';
import IconSelector from './IconSelector';
import { useTopicMetadata } from '@/lib/hooks/topics/useTopicMetadata';
import { useCreateMetadata } from '@/lib/hooks/topics/useCreateMetadata';
import { useUpdateMetadata } from '@/lib/hooks/topics/useUpdateMetadata';
import { useUpdateTopic } from '@/lib/hooks/topics/useUpdateTopic';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';
import type { Topic } from '@/lib/actions/topic-actions';

type FileActionState = 'untouched' | 'removed' | 'replaced';

interface TopicDetailsPanelProps {
  selectedTopic: Topic | null;
  locale: string;
  // Form state for descriptions (managed by parent)
  arabicSummary: string;
  englishSummary: string;
  // Form handlers for descriptions
  onArabicSummaryChange: (value: string) => void;
  onEnglishSummaryChange: (value: string) => void;
  // Description update handler
  onDescriptionUpdate?: (
    description_ar: string,
    description_en: string
  ) => void;
  // Loading state for description updates
  isUpdatingDescription?: boolean;
}

export default function TopicDetailsPanel({
  selectedTopic,
  locale,
  arabicSummary,
  englishSummary,
  onArabicSummaryChange,
  onEnglishSummaryChange,
  onDescriptionUpdate,
  isUpdatingDescription = false,
}: TopicDetailsPanelProps) {
  const { t } = useTranslation('topics');
  const { showToast } = useToastHttpHandler();

  // Metadata state (managed internally by this component)
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [thumbnailImageFile, setThumbnailImageFile] = useState<File | null>(
    null
  );
  // Use undefined to indicate "not touched", null to indicate "removed", File to indicate "changed"
  const [qualityStandardsFile, setQualityStandardsFile] = useState<
    File | null | undefined
  >(undefined);

  // Track initial metadata state to detect changes
  const [initialMetadataState, setInitialMetadataState] = useState<{
    id: number | null;
    icon: string | null;
    logo: string | null;
    banner: string | null;
    quality_standards_file: string | null;
  } | null>(null);

  const [initializedTopicId, setInitializedTopicId] = useState<number | null>(
    null
  );
  const [metadataSignature, setMetadataSignature] = useState<string | null>(
    null
  );
  const [logoAction, setLogoAction] = useState<FileActionState>('untouched');
  const [bannerAction, setBannerAction] =
    useState<FileActionState>('untouched');

  // Fetch metadata for the selected topic
  const { data: metadata, isLoading: isLoadingMetadata } = useTopicMetadata(
    selectedTopic?.id || null
  );

  // Initialize metadata fields when metadata is loaded or topic changes
  useEffect(() => {
    if (!selectedTopic) {
      setSelectedIcon(null);
      setCoverImageFile(null);
      setThumbnailImageFile(null);
      setQualityStandardsFile(null);
      setInitialMetadataState(null);
      setInitializedTopicId(null);
      setMetadataSignature(null);
      setLogoAction('untouched');
      setBannerAction('untouched');
      return;
    }

    const topicId = selectedTopic.id;
    const newSignature = metadata
      ? `${metadata.id}-${metadata.updated_at ?? ''}`
      : null;

    const shouldInitialize =
      initializedTopicId !== topicId || metadataSignature !== newSignature;

    if (!shouldInitialize || isLoadingMetadata) {
      return;
    }

    if (metadata) {
      setSelectedIcon(metadata.icon || null);
      setCoverImageFile(null);
      setThumbnailImageFile(null);
      setQualityStandardsFile(undefined);
      setInitialMetadataState({
        id: metadata.id,
        icon: metadata.icon || null,
        logo: metadata.logo || null,
        banner: metadata.banner || null,
        quality_standards_file: metadata.quality_standards_file || null,
      });
      setLogoAction('untouched');
      setBannerAction('untouched');
    } else {
      setSelectedIcon(null);
      setCoverImageFile(null);
      setThumbnailImageFile(null);
      setQualityStandardsFile(undefined);
      setInitialMetadataState(null);
      setLogoAction('untouched');
      setBannerAction('untouched');
    }

    setInitializedTopicId(topicId);
    setMetadataSignature(newSignature);
  }, [
    metadata,
    selectedTopic,
    isLoadingMetadata,
    initializedTopicId,
    metadataSignature,
  ]);

  const handleCoverImageChange = (file: File | null) => {
    setCoverImageFile(file);
    setLogoAction(file ? 'replaced' : 'removed');
  };

  const handleThumbnailImageChange = (file: File | null) => {
    setThumbnailImageFile(file);
    setBannerAction(file ? 'replaced' : 'removed');
  };

  // Helper function to handle metadata validation errors (400 status)
  const handleMetadataValidationError = (error: unknown) => {
    if (
      error &&
      typeof error === 'object' &&
      'status' in error &&
      error.status === 400 &&
      'error' in error
    ) {
      const apiErrors = error.error as {
        icon?: string | string[];
        logo?: string | string[];
        banner?: string | string[];
        quality_standards_file?: string | string[];
        node?: string | string[];
        [key: string]: unknown;
      };

      // Collect all error messages
      const errorMessages: string[] = [];

      if (apiErrors.icon) {
        const messages = Array.isArray(apiErrors.icon)
          ? apiErrors.icon
          : [apiErrors.icon as string];
        errorMessages.push(...messages);
      }
      if (apiErrors.logo) {
        const messages = Array.isArray(apiErrors.logo)
          ? apiErrors.logo
          : [apiErrors.logo as string];
        errorMessages.push(...messages);
      }
      if (apiErrors.banner) {
        const messages = Array.isArray(apiErrors.banner)
          ? apiErrors.banner
          : [apiErrors.banner as string];
        errorMessages.push(...messages);
      }
      if (apiErrors.quality_standards_file) {
        const messages = Array.isArray(apiErrors.quality_standards_file)
          ? apiErrors.quality_standards_file
          : [apiErrors.quality_standards_file as string];
        errorMessages.push(...messages);
      }
      if (apiErrors.node) {
        const messages = Array.isArray(apiErrors.node)
          ? apiErrors.node
          : [apiErrors.node as string];
        errorMessages.push(...messages);
      }

      // Show first error message or generic message
      const validationTitle =
        t('errors.validationTitle', { defaultValue: 'Validation Error' }) ||
        'Validation Error';
      const validationMessage =
        t('errors.validationMessage', {
          defaultValue: 'Please check your input and try again.',
        }) || 'Please check your input and try again.';

      if (errorMessages.length > 0 && errorMessages[0]) {
        showToast('error', validationTitle, errorMessages[0]);
      } else {
        showToast('error', validationTitle, validationMessage);
      }
    }
  };

  // Metadata mutations
  const createMetadataMutation = useCreateMetadata({
    onSuccess: () => {
      // Metadata created successfully, form state will be updated via refetch
      // Success toast is shown by the hook
    },
    onError: (error) => {
      // Handle validation errors (400) - other errors are handled by the hook
      handleMetadataValidationError(error);
    },
  });

  const updateMetadataMutation = useUpdateMetadata({
    onSuccess: () => {
      // Metadata updated successfully, form state will be updated via refetch
      // Success toast is shown by the hook (unless suppressed)
    },
    onError: (error) => {
      // Handle validation errors (400) - other errors are handled by the hook
      handleMetadataValidationError(error);
    },
  });

  // Update topic descriptions mutation
  const updateDescriptionMutation = useUpdateTopic({
    suppressSuccessToast: true,
    onSuccess: (updatedTopic) => {
      // Call parent's onDescriptionUpdate if provided
      if (onDescriptionUpdate) {
        onDescriptionUpdate(
          updatedTopic.description_ar || '',
          updatedTopic.description_en || ''
        );
      }
    },
    onError: (error) => {
      console.error('Failed to update topic descriptions:', error);
    },
  });

  // Handle save (both descriptions and metadata)
  const handleSave = () => {
    if (!selectedTopic) return;

    // Handle metadata save (create or update)
    const isCreatingMetadata = !metadata;

    if (!selectedIcon) {
      showToast(
        'error',
        t('validation.required'),
        t('metadata.missingIcon', { defaultValue: 'Icon is required.' })
      );
      return;
    }

    if (isCreatingMetadata) {
      if (!coverImageFile) {
        showToast(
          'error',
          t('validation.required'),
          t('metadata.missingLogo', {
            defaultValue: 'Cover image (logo) is required.',
          })
        );
        return;
      }
      if (!thumbnailImageFile) {
        showToast(
          'error',
          t('validation.required'),
          t('metadata.missingBanner', {
            defaultValue: 'Thumbnail image (banner) is required.',
          })
        );
        return;
      }

      // Create new metadata
      createMetadataMutation.mutate({
        topicId: selectedTopic.id,
        input: {
          icon: selectedIcon,
          logo: coverImageFile,
          banner: thumbnailImageFile,
          quality_standards_file: qualityStandardsFile || null,
        },
      });
    } else {
      if (logoAction === 'removed') {
        showToast(
          'error',
          t('validation.required'),
          t('metadata.missingLogo', {
            defaultValue: 'Cover image (logo) is required.',
          })
        );
        return;
      }

      if (bannerAction === 'removed') {
        showToast(
          'error',
          t('validation.required'),
          t('metadata.missingBanner', {
            defaultValue: 'Thumbnail image (banner) is required.',
          })
        );
        return;
      }

      // Update existing metadata - only send fields that have actually changed
      const updateInput: {
        icon?: string;
        logo?: File;
        banner?: File;
        quality_standards_file?: File | null;
      } = {};
      // Check if icon changed
      if (selectedIcon !== initialMetadataState?.icon) {
        updateInput.icon = selectedIcon;
      }

      // Check if logo changed (only if a new file was selected)
      // When metadata loads, coverImageFile is set to null
      // If coverImageFile is not null, it means user selected a new file
      if (coverImageFile !== null) {
        updateInput.logo = coverImageFile;
      }

      // Check if banner changed (only if a new file was selected)
      // When metadata loads, thumbnailImageFile is set to null
      // If thumbnailImageFile is not null, it means user selected a new file
      if (thumbnailImageFile !== null) {
        updateInput.banner = thumbnailImageFile;
      }

      // Check if quality_standards_file changed
      // qualityStandardsFile can be:
      // - undefined: user hasn't touched it (no change - don't include in update)
      // - null: user removed it (change if initial was not null)
      // - File: user selected a new file (change - always include if it's a File)
      if (qualityStandardsFile !== undefined) {
        const initialQualityFile = initialMetadataState?.quality_standards_file;
        const currentQualityFile = qualityStandardsFile;

        // Changed if:
        // 1. Initial was null and now is a file (added)
        // 2. Initial was a file and now is null (removed)
        // 3. Current is a File (user selected a new file, regardless of initial state)
        const wasChanged =
          (initialQualityFile === null && currentQualityFile !== null) ||
          (initialQualityFile !== null && currentQualityFile === null) ||
          currentQualityFile instanceof File;

        if (wasChanged) {
          updateInput.quality_standards_file = currentQualityFile;
        }
      }

      // Only update if there are actual changes
      if (Object.keys(updateInput).length > 0) {
        updateMetadataMutation.mutate({
          topicId: selectedTopic.id,
          metadataId: metadata.id,
          input: updateInput,
        });
      }
    }
    // Update descriptions
    updateDescriptionMutation.mutate({
      id: selectedTopic.id,
      name_ar: selectedTopic.name_ar, // Keep existing name
      name_en: selectedTopic.name_en, // Keep existing name
      description_ar: arabicSummary.trim() || null,
      description_en: englishSummary.trim() || null,
    });
  };

  const isLoading =
    updateDescriptionMutation.isPending ||
    createMetadataMutation.isPending ||
    updateMetadataMutation.isPending ||
    isUpdatingDescription;

  return (
    <div className="w-full h-full p-4 sm:p-6 lg:py-2 lg:px-8 min-h-[400px] overflow-y-auto">
      {selectedTopic ? (
        <FieldSet className="w-full">
          <div className="flex items-center justify-start gap-2 mb-2 border-x border-b border-neutral-light-grey py-2 px-4 rounded-4xl shadow-sm">
            <FieldLegend className="m-0 text-brand-primary">
              {locale === 'ar' ? selectedTopic.name_ar : selectedTopic.name_en}
            </FieldLegend>
            <Badge
              variant="secondary"
              className="bg-purple-100 text-purple-700 border-purple-200 font-light"
            >
              {t('mainTopic')}
            </Badge>
          </div>
          <FieldGroup className="gap-6">
            {/* Arabic Summary */}
            <Field>
              <FieldLabel htmlFor="arabic-summary">
                {t('arabicSummary')}
              </FieldLabel>
              <Textarea
                id="arabic-summary"
                placeholder={t('arabicSummaryPlaceholder')}
                value={arabicSummary}
                onChange={(e) => onArabicSummaryChange(e.target.value)}
                className="text-neutral-rich-black font-light resize-none overflow-y-auto h-[5rem]"
              />
            </Field>

            {/* English Summary */}
            <Field>
              <FieldLabel htmlFor="english-summary">
                {t('englishSummary')}
              </FieldLabel>
              <Textarea
                id="english-summary"
                placeholder={t('englishSummaryPlaceholder')}
                value={englishSummary}
                onChange={(e) => onEnglishSummaryChange(e.target.value)}
                className="text-neutral-rich-black font-normal resize-none overflow-y-auto h-[5rem]"
              />
            </Field>

            {/* Icon Selector */}
            <div className="grid lg:grid-cols-4 sm:grid-cols-1 md:grid-cols-2 gap-4">
              <IconSelector
                label={t('icon')}
                selectedIcon={selectedIcon}
                onIconChange={setSelectedIcon}
                disabled={isLoading}
                isRequired={true}
              />

              {/* Cover Image Upload */}
              <FileUploader
                label={t('coverImage')}
                acceptedTypes={['.png', '.jpg', '.jpeg', '.svg']}
                maxSizeMB={5}
                file={coverImageFile}
                onFileChange={handleCoverImageChange}
                locale={locale}
                disabled={isLoading}
                isRequired={true}
                existingFileUrl={metadata?.logo || null}
              />

              {/* Thumbnail Image Upload */}
              <FileUploader
                label={t('thumbnailImage')}
                acceptedTypes={['.png', '.jpg', '.jpeg', '.svg']}
                maxSizeMB={5}
                file={thumbnailImageFile}
                onFileChange={handleThumbnailImageChange}
                locale={locale}
                disabled={isLoading}
                isRequired={true}
                existingFileUrl={metadata?.banner || null}
              />

              {/* International Quality Standards Upload */}
              <FileUploader
                label={t('internationalQualityStandards')}
                acceptedTypes={['.pdf']}
                maxSizeMB={50}
                file={qualityStandardsFile ?? null}
                onFileChange={setQualityStandardsFile}
                locale={locale}
                disabled={isLoading}
                isRequired={false}
                existingFileUrl={metadata?.quality_standards_file || null}
              />
            </div>
            <div className="w-full mx-auto border-b border-neutral-silver-gray mt-4"></div>
            {/* Save Button */}
            <div className="flex justify-end pt-2">
              <Button
                onClick={handleSave}
                disabled={isLoading || !selectedTopic}
                className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary hover:bg-brand-primary/70 text-neutral-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('save')}
              </Button>
            </div>
          </FieldGroup>
        </FieldSet>
      ) : (
        <div className="flex flex-col items-center justify-center h-full">
          <FileText className="w-12 h-12 sm:w-16 sm:h-16 text-neutral-silver-gray mx-auto mb-3 sm:mb-4" />
          <p className="text-neutral-rich-black text-xs sm:text-sm lg:text-base mb-2 px-2">
            {t('noSubTopicSelected')}
          </p>
          <p className="text-neutral-rich-black text-xs sm:text-sm lg:text-base mb-2 px-2">
            {t('selectSubTopic')}
          </p>
        </div>
      )}
    </div>
  );
}
