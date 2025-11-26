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
import { useLoadingOverlay } from '@jindc/ui/components/loading-overlay-provider';
import type { Topic } from '@/lib/actions/topic-actions';
import { truncateString } from '@/lib/utils/string-utils';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@jindc/ui/components/tooltip';

const TOPIC_NAME_MAX_LENGTH = 30;

type FileActionState = 'untouched' | 'removed' | 'replaced';

export interface MainTopicDetailsPanelProps {
  selectedTopic: Topic | null;
  locale: string;
  arabicSummary: string;
  englishSummary: string;
  onArabicSummaryChange: (value: string) => void;
  onEnglishSummaryChange: (value: string) => void;
  onDescriptionUpdate?: (
    description_ar: string,
    description_en: string
  ) => void;
  isUpdatingDescription?: boolean;
}

export default function MainTopicDetailsPanel({
  selectedTopic,
  locale,
  arabicSummary,
  englishSummary,
  onArabicSummaryChange,
  onEnglishSummaryChange,
  onDescriptionUpdate,
  isUpdatingDescription = false,
}: MainTopicDetailsPanelProps) {
  const { t } = useTranslation('topics');
  const { showToast } = useToastHttpHandler();
  const { showLoading, hideLoading } = useLoadingOverlay();

  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [thumbnailImageFile, setThumbnailImageFile] = useState<File | null>(
    null
  );
  const [qualityStandardsFile, setQualityStandardsFile] = useState<
    File | null | undefined
  >(undefined);

  const [initialMetadataState, setInitialMetadataState] = useState<{
    id: string | null;
    icon: string | null;
    logo: string | null;
    banner: string | null;
    quality_standards_file: string | null;
  } | null>(null);

  const [initializedTopicId, setInitializedTopicId] = useState<string | null>(
    null
  );
  const [metadataSignature, setMetadataSignature] = useState<string | null>(
    null
  );
  const [logoAction, setLogoAction] = useState<FileActionState>('untouched');
  const [bannerAction, setBannerAction] =
    useState<FileActionState>('untouched');

  const { data: metadata, isLoading: isLoadingMetadata } = useTopicMetadata(
    selectedTopic?.id || null
  );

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

  const createMetadataMutation = useCreateMetadata({
    onSuccess: () => {},
    onError: (error) => {
      handleMetadataValidationError(error);
    },
  });

  const updateMetadataMutation = useUpdateMetadata({
    onSuccess: () => {},
    onError: (error) => {
      handleMetadataValidationError(error);
    },
  });

  const updateDescriptionMutation = useUpdateTopic({
    suppressSuccessToast: true,
    onSuccess: (updatedTopic) => {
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

  const trimmedArabicSummary = arabicSummary.trim();
  const trimmedEnglishSummary = englishSummary.trim();
  const topicArabicBaseline = selectedTopic?.description_ar?.trim() || '';
  const topicEnglishBaseline = selectedTopic?.description_en?.trim() || '';
  const isSummaryDirty =
    trimmedArabicSummary !== topicArabicBaseline ||
    trimmedEnglishSummary !== topicEnglishBaseline;

  const isCreatingMetadata = !metadata;
  const iconDirty = selectedIcon !== (initialMetadataState?.icon ?? null);
  const logoDirty = isCreatingMetadata
    ? coverImageFile !== null
    : logoAction !== 'untouched';
  const bannerDirty = isCreatingMetadata
    ? thumbnailImageFile !== null
    : bannerAction !== 'untouched';
  const qualityDirty = (() => {
    if (qualityStandardsFile === undefined) return false;
    const initialQuality = initialMetadataState?.quality_standards_file ?? null;
    if (qualityStandardsFile === null) {
      return initialQuality !== null;
    }
    if (qualityStandardsFile instanceof File) {
      return true;
    }
    return false;
  })();
  const isMetadataDirty = iconDirty || logoDirty || bannerDirty || qualityDirty;
  const isDirty = isSummaryDirty || isMetadataDirty;

  useEffect(() => {
    const isMetadataMutating =
      createMetadataMutation.isPending || updateMetadataMutation.isPending;

    if (isMetadataMutating) {
      showLoading({ spinnerClassName: 'text-brand-primary' });
      return () => {
        hideLoading();
      };
    }

    return undefined;
  }, [
    createMetadataMutation.isPending,
    updateMetadataMutation.isPending,
    showLoading,
    hideLoading,
  ]);

  const handleSave = () => {
    if (!selectedTopic || !isDirty) return;

    if (isMetadataDirty) {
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

        const updateInput: {
          icon?: string;
          logo?: File;
          banner?: File;
          quality_standards_file?: File | null;
        } = {};

        if (iconDirty) {
          updateInput.icon = selectedIcon ?? undefined;
        }

        if (logoDirty && coverImageFile !== null) {
          updateInput.logo = coverImageFile;
        }

        if (bannerDirty && thumbnailImageFile !== null) {
          updateInput.banner = thumbnailImageFile;
        }

        if (qualityStandardsFile !== undefined) {
          const initialQualityFile =
            initialMetadataState?.quality_standards_file ?? null;
          const currentQualityFile = qualityStandardsFile;

          const wasChanged =
            (initialQualityFile === null && currentQualityFile !== null) ||
            (initialQualityFile !== null && currentQualityFile === null) ||
            currentQualityFile instanceof File;

          if (wasChanged) {
            updateInput.quality_standards_file = currentQualityFile;
          }
        }

        if (Object.keys(updateInput).length > 0 && metadata) {
          updateMetadataMutation.mutate({
            topicId: selectedTopic.id,
            metadataId: metadata.id,
            input: updateInput,
          });
        }
      }
    }

    if (isSummaryDirty) {
      updateDescriptionMutation.mutate({
        id: selectedTopic.id,
        name_ar: selectedTopic.name_ar,
        name_en: selectedTopic.name_en,
        description_ar:
          trimmedArabicSummary === '' ? null : trimmedArabicSummary,
        description_en:
          trimmedEnglishSummary === '' ? null : trimmedEnglishSummary,
      });
    }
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
            <Tooltip>
              <TooltipTrigger asChild>
                <FieldLegend className="m-0 text-brand-primary cursor-default">
                  {truncateString(
                    locale === 'ar'
                      ? (selectedTopic.name_ar ?? '')
                      : (selectedTopic.name_en ?? ''),
                    TOPIC_NAME_MAX_LENGTH
                  )}
                </FieldLegend>
              </TooltipTrigger>
              <TooltipContent>
                {locale === 'ar'
                  ? (selectedTopic.name_ar ?? '')
                  : (selectedTopic.name_en ?? '')}
              </TooltipContent>
            </Tooltip>
            <Badge
              variant="secondary"
              className="bg-neutral-icon-bg10 text-neutral-aqua border-neutral-aqua20 font-light"
            >
              {t('mainTopic')}
            </Badge>
          </div>
          <FieldGroup className="gap-6">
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

            <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
              <IconSelector
                label={t('icon')}
                selectedIcon={selectedIcon}
                onIconChange={setSelectedIcon}
                disabled={isLoading}
                isRequired={true}
              />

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

            <div className="w-full mx-auto border-b border-neutral-silver-gray mt-4" />

            <div className="flex justify-end pt-2">
              <Button
                onClick={handleSave}
                disabled={isLoading || !selectedTopic || !isDirty}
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
