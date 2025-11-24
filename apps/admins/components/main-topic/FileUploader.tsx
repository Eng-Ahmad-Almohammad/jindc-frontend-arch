'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  AlertCircle,
  Upload,
  FileText,
  SquarePen,
  Trash2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@jindc/ui/lib/utils';
import { Field, FieldLabel } from '@jindc/ui/components/field';
import { Button } from '@jindc/ui/components/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@jindc/ui/components/tooltip';
import { truncateString } from '@/lib/utils/string-utils';

const FILE_NAME_MAX_LENGTH = 30;

interface FileUploaderProps {
  label: string;
  acceptedTypes: string[];
  maxSizeMB: number;
  file: File | null;
  onFileChange: (file: File | null) => void;
  locale?: string;
  disabled?: boolean;
  error?: string;
  isRequired?: boolean;
  existingFileUrl?: string | null; // URL to existing file from API
}

export default function FileUploader({
  label,
  acceptedTypes,
  maxSizeMB,
  file,
  onFileChange,
  locale = 'en',
  disabled = false,
  isRequired = false,
  error,
  existingFileUrl,
}: FileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation('common');
  const [internalError, setInternalError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isRemoved, setIsRemoved] = useState(false); // Track if existing file was removed

  // Check if file is an image
  const isImageFile = (file: File | null): boolean => {
    if (!file) return false;
    return file.type.startsWith('image/');
  };

  // Check if URL is an image based on extension
  const isImageUrl = (url: string | null | undefined): boolean => {
    if (!url) return false;
    const imageExtensions = ['.png', '.jpg', '.jpeg', '.svg', '.gif', '.webp'];
    return imageExtensions.some((ext) => url.toLowerCase().endsWith(ext));
  };

  // Get file name from URL
  const getFileNameFromUrl = (url: string | null | undefined): string => {
    if (!url) return '';

    // Get the last part of the URL (filename)
    const parts = url.split('/');
    let filename = parts[parts.length - 1] || '';
    if (parts[parts.length - 2] === 'download') {
      filename = parts[parts.length - 3] || '';
    }

    // Check if filename contains double hyphen (--), which indicates fileName--uuid.ext format
    if (filename.includes('--')) {
      // Split by double hyphen
      const doubleHyphenIndex = filename.indexOf('--');
      const namePart = filename.substring(0, doubleHyphenIndex);

      // Extract file extension from the original filename (after the uuid)
      const extensionMatch = filename.match(/\.([^.]+)$/);
      const extension = extensionMatch ? `.${extensionMatch[1]}` : '';

      // Return name part with extension
      return namePart.replaceAll('_', ' ') + extension;
    }

    // If no double hyphen, return the filename as is
    return filename.replaceAll('_', ' ');
  };

  // Construct full URL from relative path
  const getFullUrl = (url: string | null | undefined): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    // If it's a relative path, prepend the backend base URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_BACKEND_API || '';
    return baseUrl + url;
  };

  // Reset removed state when existingFileUrl changes (new topic selected)
  React.useEffect(() => {
    setIsRemoved(false);
  }, [existingFileUrl]);

  // Generate image preview URL
  React.useEffect(() => {
    if (file && isImageFile(file)) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else if (
      existingFileUrl &&
      isImageUrl(existingFileUrl) &&
      !file &&
      !isRemoved
    ) {
      // Use existing file URL if no new file is selected and not removed
      setImagePreview(getFullUrl(existingFileUrl));
    } else {
      setImagePreview(null);
    }
  }, [file, existingFileUrl, isRemoved]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setInternalError(null);

    // Reset removed state when a new file is selected (user is replacing)
    if (selectedFile) {
      setIsRemoved(false);
    }

    if (selectedFile) {
      // Check file type
      const fileExtension = selectedFile.name.split('.').pop()?.toLowerCase();
      const normalizedTypes = acceptedTypes.map((type) =>
        type.replace('.', '').toLowerCase()
      );

      // Map file extensions to MIME types
      const mimeTypeMap: Record<string, string[]> = {
        png: ['image/png'],
        jpg: ['image/jpeg', 'image/jpg'],
        jpeg: ['image/jpeg', 'image/jpg'],
        svg: ['image/svg+xml'],
        pdf: ['application/pdf'],
        csv: ['text/csv'],
        xlsx: [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
        xls: ['application/vnd.ms-excel'],
      };

      const isValidType = normalizedTypes.some((type) => {
        const mimeTypes = mimeTypeMap[type] || [];
        return (
          (mimeTypes.length > 0 && mimeTypes.includes(selectedFile.type)) ||
          fileExtension === type
        );
      });

      // Check file size
      const isValidSize = selectedFile.size <= maxSizeMB * 1024 * 1024;

      if (!isValidType) {
        onFileChange(null);
        setInternalError(
          locale === 'ar'
            ? t('fileUpload.invalidFileType', {
                types: acceptedTypes.join(', '),
                defaultValue: `أنواع الإمتدادات المسموحة ${acceptedTypes.join(', ')}`,
              })
            : t('fileUpload.invalidFileType', {
                types: acceptedTypes.join(', '),
                defaultValue: `Allowed file types: ${acceptedTypes.join(', ')}`,
              })
        );
        return;
      }

      if (!isValidSize) {
        onFileChange(null);
        setInternalError(
          locale === 'ar'
            ? t('fileUpload.invalidFileSize', {
                maxSize: maxSizeMB,
                defaultValue: `الحد الأقصى لحجم الملف هو ${maxSizeMB}MB`,
              })
            : t('fileUpload.invalidFileSize', {
                maxSize: maxSizeMB,
                defaultValue: `The maximum file size is ${maxSizeMB}MB`,
              })
        );
        return;
      }
    }

    onFileChange(selectedFile);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setInternalError(null);

    const droppedFile = e.dataTransfer.files?.[0] || null;

    // Reset removed state when a new file is dropped (user is replacing)
    if (droppedFile) {
      setIsRemoved(false);
    }

    if (droppedFile) {
      const fileExtension = droppedFile.name.split('.').pop()?.toLowerCase();
      const normalizedTypes = acceptedTypes.map((type) =>
        type.replace('.', '').toLowerCase()
      );

      // Map file extensions to MIME types
      const mimeTypeMap: Record<string, string[]> = {
        png: ['image/png'],
        jpg: ['image/jpeg', 'image/jpg'],
        jpeg: ['image/jpeg', 'image/jpg'],
        svg: ['image/svg+xml'],
        pdf: ['application/pdf'],
        csv: ['text/csv'],
        xlsx: [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
        xls: ['application/vnd.ms-excel'],
      };

      const isValidType = normalizedTypes.some((type) => {
        const mimeTypes = mimeTypeMap[type] || [];
        return (
          (mimeTypes.length > 0 && mimeTypes.includes(droppedFile.type)) ||
          fileExtension === type
        );
      });

      const isValidSize = droppedFile.size <= maxSizeMB * 1024 * 1024;

      if (!isValidType) {
        onFileChange(null);
        setInternalError(
          locale === 'ar'
            ? t('fileUpload.invalidFileType', {
                types: acceptedTypes.join(', '),
                defaultValue: `أنواع الإمتدادات المسموحة ${acceptedTypes.join(', ')}`,
              })
            : t('fileUpload.invalidFileType', {
                types: acceptedTypes.join(', '),
                defaultValue: `Allowed file types: ${acceptedTypes.join(', ')}`,
              })
        );
        return;
      }

      if (!isValidSize) {
        onFileChange(null);
        setInternalError(
          locale === 'ar'
            ? t('fileUpload.invalidFileSize', {
                maxSize: maxSizeMB,
                defaultValue: `الحد الأقصى لحجم الملف هو ${maxSizeMB}MB`,
              })
            : t('fileUpload.invalidFileSize', {
                maxSize: maxSizeMB,
                defaultValue: `The maximum file size is ${maxSizeMB}MB`,
              })
        );
        return;
      }
    }

    onFileChange(droppedFile);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = () => {
    onFileChange(null);
    setInternalError(null);
    setImagePreview(null);
    setIsRemoved(true); // Mark existing file as removed
    // Reset the file input value so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Determine if we should show existing file or new file
  const hasExistingFile = existingFileUrl && !file && !isRemoved;
  const showExistingFile = Boolean(hasExistingFile);

  const renderSelectedPreview = (
    previewName: string,
    isImage: boolean,
    previewSource: string | null
  ) => {
    const truncatedName = truncateString(
      previewName ?? '',
      FILE_NAME_MAX_LENGTH
    );
    const showTooltip =
      previewName && previewName.length > FILE_NAME_MAX_LENGTH;
    const nameContent = (
      <span className="font-medium text-brand-primary break-words text-center text-sm truncate">
        {truncatedName}
      </span>
    );

    return (
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={cn(
          'flex flex-col items-center gap-3 w-full rounded-md border-2 border-dashed px-6 py-6 transition-colors',
          error || internalError
            ? 'border-red-500 bg-red-50'
            : 'border-brand-primary bg-blue-100'
        )}
      >
        <div className="flex flex-col items-center justify-center gap-3">
          {isImage && previewSource ? (
            <div className="relative w-16 h-16 rounded-md overflow-hidden border border-brand-primary bg-neutral-white">
              <Image
                src={previewSource}
                alt={previewName}
                fill
                className="object-contain"
                unoptimized
              />
            </div>
          ) : (
            <FileText className="w-16 h-16 text-brand-primary" />
          )}
          <div className="flex items-center gap-2 max-w-[12rem]">
            <CheckCircle2 className="w-5 h-5 text-brand-primary flex-shrink-0" />
            {showTooltip ? (
              <Tooltip>
                <TooltipTrigger asChild>{nameContent}</TooltipTrigger>
                <TooltipContent>{previewName}</TooltipContent>
              </Tooltip>
            ) : (
              nameContent
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            onClick={handleClick}
            disabled={disabled}
            className="flex-1 bg-brand-primary hover:bg-brand-primary/70 text-neutral-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={t('fileUpload.replaceFile')}
          >
            <SquarePen className="w-5 h-5" />
          </Button>
          <Button
            size="icon"
            onClick={handleRemove}
            disabled={disabled}
            className="flex-1 bg-brand-primary-danger hover:bg-brand-primary-danger/70 text-neutral-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={t('remove')}
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Field className="h-full">
      <FieldLabel>
        {label} {isRequired && <span className="text-red-500">*</span>}
      </FieldLabel>
      <div className="flex flex-col gap-2 w-full h-full">
        {file ? (
          renderSelectedPreview(file.name, isImageFile(file), imagePreview)
        ) : showExistingFile ? (
          renderSelectedPreview(
            getFileNameFromUrl(existingFileUrl),
            isImageUrl(existingFileUrl),
            imagePreview
          )
        ) : (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className={cn(
              'flex flex-col items-center justify-between gap-3 px-6 py-6 rounded-md border-2 border-dashed border-neutral-silver-gray bg-neutral-white h-full',
              internalError || error ? 'border-red-500 bg-red-50' : ''
            )}
          >
            <Upload
              className={cn(
                'w-6 h-6',
                internalError || error
                  ? 'text-red-500'
                  : 'text-neutral-silver-gray'
              )}
            />
            <p
              className={cn(
                'font-medium text-center',
                internalError || error
                  ? 'text-red-700'
                  : 'text-neutral-rich-black'
              )}
            >
              {t('noFileSelected')}
            </p>
            <p className="text-xs text-neutral-silver-gray text-center">
              {t('fileUpload.maxSize', {
                maxSize: maxSizeMB,
                types: acceptedTypes.join(', '),
                defaultValue: `Maximum file size is ${maxSizeMB}MB, supported formats: ${acceptedTypes.join(', ')}`,
              })}
            </p>
            <Button
              type="button"
              onClick={handleClick}
              className="mt-2 px-4 bg-brand-primary rounded-md py-2 text-white text-sm cursor-pointer hover:bg-brand-primary/70 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={disabled}
            >
              {t('browseFiles')}
            </Button>
          </div>
        )}
        <input
          type="file"
          ref={fileInputRef}
          accept={acceptedTypes.join(',')}
          className="hidden"
          onChange={handleFileSelect}
          disabled={disabled}
        />

        {internalError && (
          <span className="text-sm text-red-500 mt-1 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {internalError}
          </span>
        )}
        {error && !internalError && (
          <span className="text-xs text-red-500 mt-1 flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {error}
          </span>
        )}
      </div>
    </Field>
  );
}
