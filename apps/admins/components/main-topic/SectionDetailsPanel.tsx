'use client';

import { useEffect, useMemo, useState } from 'react';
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
import type { Section } from '@/lib/actions/section-actions';
import { useSectionMetadata } from '@/lib/hooks/sections/useSectionMetadata';
import { useCreateSectionMetadata } from '@/lib/hooks/sections/useCreateSectionMetadata';
import { useUpdateSectionMetadata } from '@/lib/hooks/sections/useUpdateSectionMetadata';
import { useLoadingOverlay } from '@jindc/ui/components/loading-overlay-provider';
import { truncateString } from '@/lib/utils/string-utils';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@jindc/ui/components/tooltip';

interface SectionDetailsPanelProps {
  selectedSection: Section | null;
  arabicSummary: string;
  englishSummary: string;
  initialArabicSummary: string;
  initialEnglishSummary: string;
  onArabicSummaryChange: (value: string) => void;
  onEnglishSummaryChange: (value: string) => void;
  onDescriptionUpdate: (
    description_ar: string | null,
    description_en: string | null
  ) => void;
  isUpdatingDescription: boolean;
}

type FileActionState = 'untouched' | 'removed' | 'replaced';

export default function SectionDetailsPanel({
  selectedSection,
  arabicSummary,
  englishSummary,
  initialArabicSummary,
  initialEnglishSummary,
  onArabicSummaryChange,
  onEnglishSummaryChange,
  onDescriptionUpdate,
  isUpdatingDescription,
}: SectionDetailsPanelProps) {
  const { t, i18n } = useTranslation('topics');
  const { showLoading, hideLoading } = useLoadingOverlay();

  const topicId = selectedSection?.parent?.toString() ?? null;
  const sectionId = selectedSection?.id?.toString() ?? null;

  const { data: sectionMetadata, isLoading: isMetadataLoading } =
    useSectionMetadata(topicId, sectionId);

  const [metadataId, setMetadataId] = useState<string | null>(null);
  const [methodologyArabic, setMethodologyArabic] = useState('');
  const [methodologyEnglish, setMethodologyEnglish] = useState('');
  const [initialMethodologyArabic, setInitialMethodologyArabic] = useState('');
  const [initialMethodologyEnglish, setInitialMethodologyEnglish] =
    useState('');
  const [metadataFile, setMetadataFile] = useState<File | null>(null);
  const [existingMetadataFileUrl, setExistingMetadataFileUrl] = useState<
    string | null
  >(null);
  const [initialMetadataFileUrl, setInitialMetadataFileUrl] = useState<
    string | null
  >(null);
  const [metadataFileAction, setMetadataFileAction] =
    useState<FileActionState>('untouched');

  useEffect(() => {
    if (!selectedSection || !topicId || !sectionId) {
      setMetadataId(null);
      setMethodologyArabic('');
      setMethodologyEnglish('');
      setInitialMethodologyArabic('');
      setInitialMethodologyEnglish('');
      setMetadataFile(null);
      setExistingMetadataFileUrl(null);
      setInitialMetadataFileUrl(null);
      setMetadataFileAction('untouched');
      return;
    }

    if (isMetadataLoading) return;

    if (sectionMetadata) {
      setMetadataId(sectionMetadata.id.toString());
      const ar = sectionMetadata.methodology_ar ?? '';
      const en = sectionMetadata.methodology_en ?? '';

      setMethodologyArabic(ar);
      setMethodologyEnglish(en);
      setInitialMethodologyArabic(ar);
      setInitialMethodologyEnglish(en);

      const fileUrl = sectionMetadata.metadata_file || null;
      setExistingMetadataFileUrl(fileUrl);
      setInitialMetadataFileUrl(fileUrl);
      setMetadataFile(null);
      setMetadataFileAction('untouched');
    } else {
      setMetadataId(null);
      setMethodologyArabic('');
      setMethodologyEnglish('');
      setInitialMethodologyArabic('');
      setInitialMethodologyEnglish('');
      setMetadataFile(null);
      setExistingMetadataFileUrl(null);
      setInitialMetadataFileUrl(null);
      setMetadataFileAction('untouched');
    }
  }, [selectedSection, topicId, sectionId, sectionMetadata, isMetadataLoading]);

  const createSectionMetadataMutation = useCreateSectionMetadata();
  const updateSectionMetadataMutation = useUpdateSectionMetadata();

  const trimmedArabicSummary = arabicSummary.trim();
  const trimmedEnglishSummary = englishSummary.trim();
  const isSummaryDirty =
    trimmedArabicSummary !== initialArabicSummary ||
    trimmedEnglishSummary !== initialEnglishSummary;

  const trimmedMethodologyArabic = methodologyArabic.trim();
  const trimmedMethodologyEnglish = methodologyEnglish.trim();

  const metadataFileChanged = useMemo(() => {
    if (metadataFileAction === 'replaced') {
      return metadataFile !== null;
    }

    if (metadataFileAction === 'removed') {
      return Boolean(initialMetadataFileUrl);
    }

    return false;
  }, [metadataFileAction, metadataFile, initialMetadataFileUrl]);

  const isMetadataDirty =
    trimmedMethodologyArabic !== initialMethodologyArabic ||
    trimmedMethodologyEnglish !== initialMethodologyEnglish ||
    metadataFileChanged;

  const isMetadataMutating =
    createSectionMetadataMutation.isPending ||
    updateSectionMetadataMutation.isPending;

  const isSaving = isUpdatingDescription || isMetadataMutating;
  const isDirty = isSummaryDirty || isMetadataDirty;

  useEffect(() => {
    if (isMetadataMutating) {
      showLoading({ spinnerClassName: 'text-brand-primary' });
      return () => {
        hideLoading();
      };
    }

    return undefined;
  }, [isMetadataMutating, showLoading, hideLoading]);

  const handleMetadataFileChange = (file: File | null) => {
    const previousAction = metadataFileAction;

    if (file) {
      setMetadataFile(file);
      setMetadataFileAction('replaced');
      setExistingMetadataFileUrl(null);
      return;
    }

    setMetadataFile(null);

    if (previousAction === 'replaced' && initialMetadataFileUrl) {
      // Revert to the previously stored file reference
      setMetadataFileAction('untouched');
      setExistingMetadataFileUrl(initialMetadataFileUrl);
      return;
    }

    if (initialMetadataFileUrl) {
      setMetadataFileAction('removed');
      setExistingMetadataFileUrl(null);
    } else {
      setMetadataFileAction('untouched');
      setExistingMetadataFileUrl(null);
    }
  };

  const handleSave = () => {
    if (!selectedSection || !isDirty || isSaving) {
      return;
    }

    if (isSummaryDirty) {
      onDescriptionUpdate(
        trimmedArabicSummary === '' ? null : trimmedArabicSummary,
        trimmedEnglishSummary === '' ? null : trimmedEnglishSummary
      );
    }

    if (!topicId || !sectionId || !isMetadataDirty) {
      return;
    }

    if (metadataId) {
      const payload: {
        topicId: string;
        sectionId: string;
        metadataId: string;
        methodology_ar?: string | null;
        methodology_en?: string | null;
        metadata_file?: File | null;
        removeFile?: boolean;
      } = {
        topicId,
        sectionId,
        metadataId,
      };

      if (trimmedMethodologyArabic !== initialMethodologyArabic) {
        payload.methodology_ar = trimmedMethodologyArabic;
      }

      if (trimmedMethodologyEnglish !== initialMethodologyEnglish) {
        payload.methodology_en = trimmedMethodologyEnglish;
      }

      if (metadataFileAction === 'replaced' && metadataFile) {
        payload.metadata_file = metadataFile;
      }

      if (metadataFileAction === 'removed') {
        payload.removeFile = true;
      }

      if (
        payload.methodology_ar !== undefined ||
        payload.methodology_en !== undefined ||
        payload.metadata_file ||
        payload.removeFile
      ) {
        updateSectionMetadataMutation.mutate(payload);
      }
    } else {
      createSectionMetadataMutation.mutate({
        topicId,
        sectionId,
        methodology_ar: trimmedMethodologyArabic,
        methodology_en: trimmedMethodologyEnglish,
        metadata_file: metadataFile ?? null,
      });
    }
  };

  if (!selectedSection) {
    return (
      <div className="w-full h-full p-4 sm:p-6 lg:py-2 lg:px-8 min-h-[400px] overflow-y-auto">
        <div className="flex flex-col items-center justify-center h-full text-center">
          <FileText className="w-12 h-12 sm:w-16 sm:h-16 text-neutral-silver-gray mx-auto mb-3 sm:mb-4" />
          <p className="text-neutral-rich-black text-xs sm:text-sm lg:text-base mb-2 px-2">
            {t('selectSubTopic')}
          </p>
        </div>
      </div>
    );
  }

  const displayName =
    i18n.language === 'ar' ? selectedSection.name_ar : selectedSection.name_en;
  const truncatedName = truncateString(displayName ?? '', 30);

  return (
    <div className="w-full h-full p-4 sm:p-6 lg:py-2 lg:px-8 min-h-[400px] overflow-y-auto">
      <FieldSet className="w-full">
        <div className="flex items-center justify-start gap-2 mb-2 border-x border-b border-neutral-light-grey py-2 px-4 rounded-4xl shadow-sm">
          <Tooltip>
            <TooltipTrigger asChild>
              <FieldLegend className="m-0 text-brand-primary cursor-default">
                {truncatedName}
              </FieldLegend>
            </TooltipTrigger>
            <TooltipContent>{displayName}</TooltipContent>
          </Tooltip>
          <Badge
            variant="secondary"
            className="bg-purple-100 text-purple-700 border-purple-200 font-light"
          >
            {t('subTopics')}
          </Badge>
        </div>

        <FieldGroup className="gap-6">
          <Field>
            <FieldLabel htmlFor="section-arabic-summary">
              {t('arabicSummary')}
            </FieldLabel>
            <Textarea
              id="section-arabic-summary"
              placeholder={t('arabicSummaryPlaceholder')}
              value={arabicSummary}
              onChange={(event) => onArabicSummaryChange(event.target.value)}
              className="text-neutral-rich-black font-light resize-none overflow-y-auto h-[5rem]"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="section-english-summary">
              {t('englishSummary')}
            </FieldLabel>
            <Textarea
              id="section-english-summary"
              placeholder={t('englishSummaryPlaceholder')}
              value={englishSummary}
              onChange={(event) => onEnglishSummaryChange(event.target.value)}
              className="text-neutral-rich-black font-normal resize-none overflow-y-auto h-[5rem]"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="section-arabic-methodology">
              {t('arabicMethodology')}
            </FieldLabel>
            <Textarea
              id="section-arabic-methodology"
              placeholder={t('arabicMethodologyPlaceholder')}
              value={methodologyArabic}
              onChange={(event) => setMethodologyArabic(event.target.value)}
              className="text-neutral-rich-black font-light resize-none overflow-y-auto h-[5rem]"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="section-english-methodology">
              {t('englishMethodology')}
            </FieldLabel>
            <Textarea
              id="section-english-methodology"
              placeholder={t('englishMethodologyPlaceholder')}
              value={methodologyEnglish}
              onChange={(event) => setMethodologyEnglish(event.target.value)}
              className="text-neutral-rich-black font-normal resize-none overflow-y-auto h-[5rem]"
            />
          </Field>

          <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
            <FileUploader
              label={t('sectionMetadataFile')}
              acceptedTypes={['.pdf', '.csv', '.xlsx', '.xls']}
              maxSizeMB={50}
              file={metadataFile}
              onFileChange={handleMetadataFileChange}
              locale={i18n.language}
              isRequired={false}
              disabled={isMetadataLoading || isSaving}
              existingFileUrl={
                metadataFileAction === 'removed'
                  ? null
                  : existingMetadataFileUrl
              }
            />
          </div>

          <div className="w-full mx-auto border-b border-neutral-silver-gray mt-4" />

          <div className="flex justify-end pt-2">
            <Button
              onClick={handleSave}
              disabled={!isDirty || isSaving || isMetadataLoading}
              className="h-[2.5rem] w-[5rem] cursor-pointer bg-brand-primary hover:bg-brand-primary/70 text-neutral-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('save')}
            </Button>
          </div>
        </FieldGroup>
      </FieldSet>
    </div>
  );
}
