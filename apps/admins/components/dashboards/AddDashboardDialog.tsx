'use client';

import { useMemo } from 'react';
import { X, LayoutDashboard } from 'lucide-react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';

import DashboardSelectionStep from './steps/DashboardSelectionStep';
import PlaceSelectionStep from './steps/PlaceSelectionStep';
import DashboardInfoStep from './steps/DashboardInfoStep';
import type { AvailableDashboard } from '@/lib/types/available-dashboard';
import type { SelectedPlace } from '@/lib/types/place-selection';

export interface AddDashboardDialogTranslations {
  title: string;
  searchPlaceholder: string;
  clearSearch: string;
  noResults: string;
  placeStep?: {
    mainPage?: string;
    governorate?: string;
    topics?: string;
    selectMainPage?: string;
    selectGovernorate?: string;
    selectTopic?: string;
    selectSection?: string;
    selectFolder?: string;
    loading?: string;
    error?: string;
  };
  infoStep?: {
    nameEn?: string;
    nameAr?: string;
    descEn?: string;
    descAr?: string;
    nameEnPlaceholder?: string;
    nameArPlaceholder?: string;
    descEnPlaceholder?: string;
    descArPlaceholder?: string;
  };
  actions: {
    cancel: string;
    next: string;
    previous: string;
    confirm: string;
  };
}

interface AddDashboardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDashboardId: string | null;
  onSelectedDashboardIdChange: (dashboardId: string | null) => void;
  onDashboardSelectionChange?: (dashboard: AvailableDashboard | null) => void;
  onNext?: (selectedDashboardId: string | null) => void;
  onConfirm?: () => void;
  onPrevious?: () => void;
  steps: Array<{
    id: string;
    label: string;
  }>;
  activeStepIndex?: number;
  isConfirming?: boolean;
  translations: AddDashboardDialogTranslations;
  selectedPlace?: SelectedPlace | null;
  onPlaceChange?: (place: SelectedPlace | null) => void;
  selectedDashboardName?: string | null;
  nameEn?: string;
  nameAr?: string;
  descEn?: string;
  descAr?: string;
  onNameEnChange?: (value: string) => void;
  onNameArChange?: (value: string) => void;
  onDescEnChange?: (value: string) => void;
  onDescArChange?: (value: string) => void;
  errors?: {
    name_en?: string[];
    name_ar?: string[];
    description_en?: string[];
    description_ar?: string[];
  };
}

export default function AddDashboardDialog({
  open,
  onOpenChange,
  selectedDashboardId,
  onSelectedDashboardIdChange,
  onDashboardSelectionChange,
  onNext,
  onConfirm,
  onPrevious,
  steps,
  activeStepIndex = 0,
  isConfirming = false,
  translations,
  selectedPlace = null,
  onPlaceChange,
  selectedDashboardName = null,
  nameEn = '',
  nameAr = '',
  descEn = '',
  descAr = '',
  onNameEnChange,
  onNameArChange,
  onDescEnChange,
  onDescArChange,
  errors,
}: AddDashboardDialogProps): React.ReactElement {
  const isDashboardStep = activeStepIndex === 0;
  const isPlaceStep = activeStepIndex === 1;
  const isInfoStep = activeStepIndex === 2;

  const handlePrimaryAction = () => {
    const isFinalStep = activeStepIndex === steps.length - 1;

    if (isDashboardStep && !selectedDashboardId) return;
    // Validate place selection - topics cannot be selected
    if (isPlaceStep && (!selectedPlace || selectedPlace.type === 'topic'))
      return;
    if (isInfoStep && (!nameEn.trim() || !nameAr.trim())) return;

    if (isFinalStep) {
      onConfirm?.();
      return;
    }

    onNext?.(isDashboardStep ? selectedDashboardId : null);
  };

  const handlePreviousStep = () => {
    if (isDashboardStep) return;
    onPrevious?.();
  };

  const primaryButtonDisabled =
    isConfirming ||
    (isDashboardStep ? !selectedDashboardId : false) ||
    (isPlaceStep ? !selectedPlace || selectedPlace?.type === 'topic' : false) ||
    (isInfoStep ? !nameEn?.trim() || !nameAr?.trim() : false);

  const primaryButtonLabel =
    activeStepIndex === steps.length - 1
      ? translations.actions.confirm
      : translations.actions.next;

  const handleDashboardSelect = (dashboard: AvailableDashboard | null) => {
    onDashboardSelectionChange?.(dashboard);
  };

  const progressBarWidth = useMemo(
    () => `${((activeStepIndex + 1) / steps.length) * 100}%`,
    [activeStepIndex, steps.length]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex w-full max-h-[90vh] max-w-[95vw] flex-col  border-0 p-0 shadow-xl sm:max-h-[85vh] sm:max-w-[720px] md:max-w-[860px] lg:max-w-[1000px]"
      >
        <DialogDescription className="sr-only" />
        <DialogHeader className="flex-row items-center justify-between border-b border-neutral-light-silver px-4 py-3 sm:px-6 sm:py-4">
          <DialogTitle className="border-0 p-0 text-[1.5rem] font-semibold text-brand-primary">
            {translations.title}
          </DialogTitle>
          <DialogClose className="text-neutral-dark-neutral hover:text-brand-primary">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="border-b border-neutral-light-silver bg-neutral-light-grey px-4 py-3 sm:px-6 sm:py-4">
          <div className="inline-flex flex-col items-stretch gap-4">
            <div className="flex flex-wrap items-center justify-start gap-6 text-sm font-medium text-left">
              {steps.map((step, index) => {
                const isActive = index === activeStepIndex;
                return (
                  <div
                    key={step.id}
                    className={`flex items-center gap-2 text-neutral-dark-neutral transition-colors ${isActive ? 'text-brand-primary' : ''}`}
                  >
                    <LayoutDashboard className="h-5 w-5" />
                    <span>{step.label}</span>
                  </div>
                );
              })}
            </div>
            <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-neutral-light-silver">
              <div
                className="absolute top-0 h-full rounded-full bg-brand-primary transition-all left-0 ar:left-auto ar:right-0"
                style={{ width: progressBarWidth }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
          {isDashboardStep ? (
            <DashboardSelectionStep
              selectedDashboardId={selectedDashboardId}
              onSelectDashboard={(dashboardId) =>
                onSelectedDashboardIdChange(dashboardId)
              }
              onDashboardSelect={handleDashboardSelect}
              fetchEnabled={open}
              translations={translations}
            />
          ) : isPlaceStep ? (
            <PlaceSelectionStep
              selectedPlace={selectedPlace}
              onPlaceChange={onPlaceChange || (() => {})}
              selectedDashboardName={selectedDashboardName}
              translations={translations.placeStep}
            />
          ) : isInfoStep ? (
            <DashboardInfoStep
              nameEn={nameEn}
              nameAr={nameAr}
              descEn={descEn}
              descAr={descAr}
              onNameEnChange={onNameEnChange || (() => {})}
              onNameArChange={onNameArChange || (() => {})}
              onDescEnChange={onDescEnChange || (() => {})}
              onDescArChange={onDescArChange || (() => {})}
              translations={translations.infoStep}
              errors={errors}
            />
          ) : null}
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-light-silver bg-neutral-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="h-[2.5rem] min-w-[5rem] rounded-[8px] border-neutral-light-silver bg-neutral-light-grey text-neutral-dark-neutral disabled:cursor-not-allowed disabled:opacity-60"
              onClick={handlePreviousStep}
              disabled={isDashboardStep}
            >
              {translations.actions.previous}
            </Button>
            <Button
              onClick={handlePrimaryAction}
              disabled={primaryButtonDisabled}
              className="h-[2.5rem] min-w-[5rem] rounded-[8px] bg-brand-primary text-neutral-white hover:bg-brand-primary/80 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {primaryButtonLabel}
            </Button>
          </div>
          <DialogClose asChild>
            <Button
              variant="destructive"
              className="h-[2.5rem] min-w-[5rem] rounded-[8px] bg-feedback-error text-neutral-white hover:bg-feedback-error/85"
            >
              {translations.actions.cancel}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
