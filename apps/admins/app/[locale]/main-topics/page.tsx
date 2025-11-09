'use client';
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import AddItemDialog from '@/components/main-topic/AddItemDialog';
import DeleteTopicDialog from '@/components/main-topic/DeleteTopicDialog';
import MainTopicsSlider from '@/components/main-topic/MainTopicsSlider';
import TopicTreePanel from '@/components/main-topic/TopicTreePanel';
import TopicDetailsPanel from '@/components/main-topic/TopicDetailsPanel';
import { Button } from '@jindc/ui/components/button';
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@jindc/ui/components/resizable';
import { useTopics } from '@/lib/hooks/topics/useTopics';
import { useCreateTopic } from '@/lib/hooks/topics/useCreateTopic';
import { useUpdateTopic } from '@/lib/hooks/topics/useUpdateTopic';
import type { Topic } from '@/lib/actions/topic-actions';
import { createTopicNamesSchema } from '@/lib/validations/topic-validations';
import { z } from 'zod';
import { useLoadingOverlay } from '@jindc/ui/components/loading-overlay-provider';

export default function MainTopicsPage() {
  const { t, i18n } = useTranslation('topics');
  const locale = i18n.language;
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [topicToDelete, setTopicToDelete] = useState<Topic | null>(null);
  const [topicToEdit, setTopicToEdit] = useState<Topic | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  // Form state for topic descriptions
  const [arabicSummary, setArabicSummary] = useState('');
  const [englishSummary, setEnglishSummary] = useState('');

  const { data: topics = [], isLoading } = useTopics();
  const [formErrors, setFormErrors] = useState<{
    arabicName?: string[];
    englishName?: string[];
  }>({});
  const [pendingTopicId, setPendingTopicId] = useState<number | null>(null);

  // Helper function to detect and translate uniqueness errors
  const translateApiError = (errorMessage: string): string => {
    const lowerMessage = errorMessage.toLowerCase();

    // Check for English name uniqueness error
    // API message: "A topic with this English name already exists."
    if (
      lowerMessage.includes('already exists') &&
      lowerMessage.includes('english name')
    ) {
      return t('validation.nameEnAlreadyExists');
    }

    // Check for Arabic name uniqueness error
    // API message: "A topic with this Arabic name already exists."
    if (
      lowerMessage.includes('already exists') &&
      lowerMessage.includes('arabic name')
    ) {
      return t('validation.nameArAlreadyExists');
    }

    // Return original message if no translation found
    return errorMessage;
  };

  // Reusable error handler for validation errors (400 status)
  const handleValidationError = (error: unknown) => {
    if (
      error &&
      typeof error === 'object' &&
      'status' in error &&
      error.status === 400 &&
      'error' in error
    ) {
      const apiErrors = error.error as {
        name_ar?: string | string[];
        name_en?: string | string[];
      };
      const formattedErrors: typeof formErrors = {};

      // Map API error fields (name_ar, name_en) to form error fields (arabicName, englishName)
      if (apiErrors.name_ar) {
        const errorMessages = Array.isArray(apiErrors.name_ar)
          ? apiErrors.name_ar
          : [apiErrors.name_ar as string];
        // Translate each error message
        formattedErrors.arabicName = errorMessages.map(translateApiError);
      }
      if (apiErrors.name_en) {
        const errorMessages = Array.isArray(apiErrors.name_en)
          ? apiErrors.name_en
          : [apiErrors.name_en as string];
        // Translate each error message
        formattedErrors.englishName = errorMessages.map(translateApiError);
      }

      setFormErrors(formattedErrors);
    }
  };

  // Select first topic when topics are loaded
  useEffect(() => {
    if (topics.length > 0 && selectedTopic === null) {
      const firstTopic = topics[0];
      if (firstTopic) {
        setSelectedTopic(firstTopic);
      }
    }
  }, [topics, selectedTopic]);

  // Select pending topic after topics are refetched
  useEffect(() => {
    if (pendingTopicId && topics.length > 0) {
      const newTopic = topics.find((t) => t.id === pendingTopicId);
      if (newTopic) {
        setSelectedTopic(newTopic);
        setPendingTopicId(null); // Clear pending selection
      }
    }
  }, [topics, pendingTopicId]);

  // Clear selected topic if it no longer exists in the topics array
  useEffect(() => {
    if (selectedTopic && topics.length > 0) {
      const topicExists = topics.some((t) => t.id === selectedTopic.id);
      if (!topicExists) {
        // Selected topic was deleted, select the first one
        const firstTopic = topics[0];
        if (firstTopic) {
          setSelectedTopic(firstTopic);
        } else {
          setSelectedTopic(null);
        }
      }
    } else if (selectedTopic && topics.length === 0) {
      // No topics left, clear selection
      setSelectedTopic(null);
    }
  }, [topics, selectedTopic]);

  // Initialize description fields when selectedTopic changes
  useEffect(() => {
    if (selectedTopic) {
      setArabicSummary(selectedTopic.description_ar || '');
      setEnglishSummary(selectedTopic.description_en || '');
    } else {
      setArabicSummary('');
      setEnglishSummary('');
    }
  }, [selectedTopic]);

  // Create topic mutation
  const createTopicMutation = useCreateTopic({
    onSuccess: (newTopicId) => {
      // Store the new topic ID to select it after refetch
      setPendingTopicId(newTopicId);
      // Close dialog and clear errors
      setIsDialogOpen(false);
      setFormErrors({});
      setTopicToEdit(null);
    },
    onError: handleValidationError,
  });

  // Update topic mutation (for name updates)
  const updateTopicMutation = useUpdateTopic({
    onSuccess: (updatedTopic) => {
      // Update selectedTopic immediately with the updated data
      if (selectedTopic && selectedTopic.id === updatedTopic.id) {
        setSelectedTopic(updatedTopic);
      }
      // Close dialog and clear errors
      setIsDialogOpen(false);
      setFormErrors({});
      setTopicToEdit(null);
    },
    onError: handleValidationError,
  });

  // Update topic descriptions mutation (separate from name updates)
  const updateDescriptionMutation = useUpdateTopic({
    suppressSuccessToast: true, // Suppress toast for auto-save operations
    onSuccess: (updatedTopic) => {
      // Update selectedTopic immediately with the updated data
      if (selectedTopic && selectedTopic.id === updatedTopic.id) {
        setSelectedTopic(updatedTopic);
      }
      // Update local state to reflect saved descriptions
      setArabicSummary(updatedTopic.description_ar || '');
      setEnglishSummary(updatedTopic.description_en || '');
    },
    onError: (error) => {
      // Handle errors silently for description updates (no toast to avoid spam)
      console.error('Failed to update topic descriptions:', error);
    },
  });

  const { showLoading, hideLoading } = useLoadingOverlay();

  useEffect(() => {
    const isMutating =
      createTopicMutation.isPending ||
      updateTopicMutation.isPending ||
      updateDescriptionMutation.isPending;

    if (isMutating) {
      showLoading({ spinnerClassName: 'text-brand-primary' });
      return () => {
        hideLoading();
      };
    }

    return undefined;
  }, [
    createTopicMutation.isPending,
    updateTopicMutation.isPending,
    updateDescriptionMutation.isPending,
    showLoading,
    hideLoading,
  ]);

  const handleAddMainTopic = (arabicName: string, englishName: string) => {
    // Clear previous errors
    setFormErrors({});

    // Validate with Zod (using translated messages)
    const schema = createTopicNamesSchema(t);
    const validatedFields = schema.safeParse({
      arabicName: arabicName.trim(),
      englishName: englishName.trim(),
    });

    if (!validatedFields.success) {
      setFormErrors(z.flattenError(validatedFields.error).fieldErrors);
    } else {
      // Create or update topic based on mode
      if (topicToEdit) {
        // Update existing topic
        updateTopicMutation.mutate({
          id: topicToEdit.id,
          name_ar: validatedFields.data.arabicName,
          name_en: validatedFields.data.englishName,
        });
      } else {
        // Create new topic
        createTopicMutation.mutate({
          name_ar: validatedFields.data.arabicName,
          name_en: validatedFields.data.englishName,
        });
      }
    }
  };

  const handleTopicSelect = (topic: Topic) => {
    setSelectedTopic(topic);
  };

  // Handle description updates
  const handleDescriptionUpdate = (
    description_ar: string,
    description_en: string
  ) => {
    if (!selectedTopic) return;

    // Update descriptions using PATCH (only sends description fields)
    updateDescriptionMutation.mutate({
      id: selectedTopic.id,
      name_ar: selectedTopic.name_ar, // Keep existing name
      name_en: selectedTopic.name_en, // Keep existing name
      description_ar: description_ar.trim() || null,
      description_en: description_en.trim() || null,
    });
  };

  const handleTopicEdit = (topic: Topic) => {
    setTopicToEdit(topic);
    setIsDialogOpen(true);
  };

  const handleTopicDelete = (topic: Topic) => {
    setTopicToDelete(topic);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteSuccess = () => {
    // Select next topic if the deleted topic was selected
    if (
      selectedTopic &&
      topicToDelete &&
      selectedTopic.id === topicToDelete.id
    ) {
      // Find the index of the deleted topic in the current topics array
      const deletedIndex = topics.findIndex((t) => t.id === topicToDelete.id);

      // Get the remaining topics (excluding the deleted one)
      const remainingTopics = topics.filter((t) => t.id !== topicToDelete.id);

      if (remainingTopics.length > 0) {
        // Select the next topic at the same index, or the last one if it was the last item
        const nextIndex =
          deletedIndex < remainingTopics.length
            ? deletedIndex
            : remainingTopics.length - 1;

        const nextTopic = remainingTopics[nextIndex];
        if (nextTopic) {
          setSelectedTopic(nextTopic);
        } else {
          setSelectedTopic(null);
        }
      } else {
        // No topics left
        setSelectedTopic(null);
      }
    }
    setTopicToDelete(null);
  };

  return (
    <>
      <div className="w-full pb-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 bg-neutral-white px-6 py-9 rounded-[16px]">
          {/* Page Title */}
          <h1 className="text-[2rem] sm:text-3xl md:text-4xl font-bold text-brand-primary">
            {t('title')}
          </h1>
          {/* Add Main Topic Button - Mobile First */}
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="bg-brand-primary hover:bg-brand-primary/70 text-neutral-white font-normal rounded-sm cursor-pointer"
          >
            <Plus size={20} />
            <span className="text-sm font-medium">{t('addMainTopic')}</span>
          </Button>
        </div>
        {/* Add/Edit Main Topic Dialog */}
        <AddItemDialog
          open={isDialogOpen}
          onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              setFormErrors({});
              setTopicToEdit(null);
            }
          }}
          title={topicToEdit ? t('editMainTopic') : t('addNewMainTopic')}
          arabicLabel={t('nameInArabic')}
          englishLabel={t('nameInEnglish')}
          arabicPlaceholder="اقتصاد"
          englishPlaceholder="Economic"
          actionButtonText={topicToEdit ? t('update') : t('add')}
          cancelButtonText={t('cancel')}
          onAction={handleAddMainTopic}
          initialValues={
            topicToEdit
              ? {
                  arabicName: topicToEdit.name_ar,
                  englishName: topicToEdit.name_en,
                }
              : undefined
          }
          errors={formErrors}
          isSubmitting={
            createTopicMutation.isPending || updateTopicMutation.isPending
          }
        />
        {/* Delete Topic Dialog */}
        <DeleteTopicDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          topic={topicToDelete}
          onSuccess={handleDeleteSuccess}
        />
        {/* Main Content Area */}
        <div className="bg-neutral-white rounded-lg shadow-md overflow-hidden overflow-x-auto">
          {/* Section 1: Main Topics Slider */}
          <MainTopicsSlider
            topics={topics}
            isLoading={isLoading}
            selectedTopic={selectedTopic}
            onTopicSelect={handleTopicSelect}
            onTopicEdit={handleTopicEdit}
            onTopicDelete={handleTopicDelete}
          />

          {/* Section 2 & 3: Two-column layout - Left (Details) and Right (Tree) */}
          {/* Desktop: Resizable panels */}
          <ResizablePanelGroup
            direction="horizontal"
            className="hidden lg:flex relative w-full min-w-0"
          >
            {/* Right Section - Topic Tree Panel (1/3 width, min 200px) */}
            <ResizablePanel
              defaultSize={33.33}
              minSize={15}
              maxSize={70}
              className="flex flex-col relative min-w-0"
            >
              <TopicTreePanel
                selectedTopic={selectedTopic}
                onTopicEdit={handleTopicEdit}
                onTopicDelete={handleTopicDelete}
              />
            </ResizablePanel>

            <ResizableHandle withHandle className="bg-neutral-silver-gray" />

            {/* Left Section - Topic Details Panel (2/3 width, min 500px) */}
            <ResizablePanel
              defaultSize={66.67}
              minSize={30}
              maxSize={85}
              className="flex flex-col min-w-0"
            >
              <TopicDetailsPanel
                selectedTopic={selectedTopic}
                locale={locale}
                arabicSummary={arabicSummary}
                englishSummary={englishSummary}
                onArabicSummaryChange={setArabicSummary}
                onEnglishSummaryChange={setEnglishSummary}
                onDescriptionUpdate={handleDescriptionUpdate}
                isUpdatingDescription={updateDescriptionMutation.isPending}
              />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>
    </>
  );
}
