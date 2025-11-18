'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import AddItemDialog from '@/components/main-topic/AddItemDialog';
import DeleteTopicDialog from '@/components/main-topic/DeleteTopicDialog';
import DeleteSectionDialog from '@/components/main-topic/DeleteSectionDialog';
import DeleteFolderDialog from '@/components/main-topic/DeleteFolderDialog';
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
import type {
  Section,
  CreateSectionApiResponse,
  UpdateSectionApiResponse,
} from '@/lib/actions/section-actions';
import { createTopicNamesSchema } from '@/lib/validations/topic-validations';
import { z } from 'zod';
import { useLoadingOverlay } from '@jindc/ui/components/loading-overlay-provider';
import { useCreateSection } from '@/lib/hooks/sections/useCreateSection';
import { useUpdateSection } from '@/lib/hooks/sections/useUpdateSection';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';
import { useCreateSectionMetadata } from '@/lib/hooks/sections/useCreateSectionMetadata';
import { useUpdateSectionMetadata } from '@/lib/hooks/sections/useUpdateSectionMetadata';
import { useCreateFolder } from '@/lib/hooks/folders/useCreateFolder';
import { useUpdateFolder } from '@/lib/hooks/folders/useUpdateFolder';
import { useTopicTree } from '@/lib/hooks/content-tree/useTopicTree';
import type { ContentTreeFolder } from '@/lib/actions/content-tree-actions';

export default function MainTopicsPage() {
  const { t, i18n } = useTranslation('topics');
  const locale = i18n.language;
  const { showToast } = useToastHttpHandler();
  const createSectionMetadataMutation = useCreateSectionMetadata();
  const updateSectionMetadataMutation = useUpdateSectionMetadata();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [topicToDelete, setTopicToDelete] = useState<Topic | null>(null);
  const [topicToEdit, setTopicToEdit] = useState<Topic | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [isSectionDialogOpen, setIsSectionDialogOpen] = useState(false);
  const [sectionParentTopic, setSectionParentTopic] = useState<Topic | null>(
    null
  );
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [isSectionEditDialogOpen, setIsSectionEditDialogOpen] = useState(false);
  const [sectionToEdit, setSectionToEdit] = useState<Section | null>(null);
  const [isSectionDeleteDialogOpen, setIsSectionDeleteDialogOpen] =
    useState(false);
  const [sectionToDelete, setSectionToDelete] = useState<Section | null>(null);
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [folderParentContext, setFolderParentContext] = useState<{
    topic: Topic;
    section: Section;
  } | null>(null);
  const [isFolderEditDialogOpen, setIsFolderEditDialogOpen] = useState(false);
  const [folderToEdit, setFolderToEdit] = useState<{
    section: Section;
    folder: ContentTreeFolder;
  } | null>(null);
  const [folderEditFormErrors, setFolderEditFormErrors] = useState<{
    arabicName?: string[];
    englishName?: string[];
  }>({});
  const [isFolderDeleteDialogOpen, setIsFolderDeleteDialogOpen] =
    useState(false);
  const [folderToDelete, setFolderToDelete] = useState<{
    section: Section;
    folder: ContentTreeFolder;
  } | null>(null);

  // Form state for topic descriptions
  const [arabicSummary, setArabicSummary] = useState('');
  const [englishSummary, setEnglishSummary] = useState('');
  const [sectionArabicSummary, setSectionArabicSummary] = useState('');
  const [sectionEnglishSummary, setSectionEnglishSummary] = useState('');
  const [initialSectionArabicSummary, setInitialSectionArabicSummary] =
    useState('');
  const [initialSectionEnglishSummary, setInitialSectionEnglishSummary] =
    useState('');

  const { data: topics = [], isLoading } = useTopics();
  const [formErrors, setFormErrors] = useState<{
    arabicName?: string[];
    englishName?: string[];
  }>({});
  const [sectionFormErrors, setSectionFormErrors] = useState<{
    arabicName?: string[];
    englishName?: string[];
  }>({});
  const [sectionEditFormErrors, setSectionEditFormErrors] = useState<{
    arabicName?: string[];
    englishName?: string[];
  }>({});
  const [folderFormErrors, setFolderFormErrors] = useState<{
    arabicName?: string[];
    englishName?: string[];
  }>({});
  const [pendingTopicId, setPendingTopicId] = useState<string | null>(null);
  const {
    data: topicTree,
    isLoading: isTopicTreeLoading,
    isFetching: isTopicTreeFetching,
  } = useTopicTree(selectedTopic?.id ?? null);
  const sectionsWithFolders = useMemo(() => {
    if (!selectedTopic || !topicTree?.sections) {
      return [] as Array<{ section: Section; folders: ContentTreeFolder[] }>;
    }

    return topicTree.sections.map((sectionNode) => {
      const parentId = sectionNode.parent ?? selectedTopic.id;
      const section: Section = {
        id: sectionNode.id,
        type: 'section',
        name_en: sectionNode.name_en,
        name_ar: sectionNode.name_ar,
        description_en: sectionNode.description_en ?? null,
        description_ar: sectionNode.description_ar ?? null,
        parent: parentId,
        children_count: sectionNode.folders?.length ?? 0,
        kpi_count: 0,
        has_metadata: sectionNode.has_metadata ?? false,
        created_at: sectionNode.created_at ?? '',
        updated_at: sectionNode.updated_at ?? '',
      };

      return {
        section,
        folders: sectionNode.folders ?? [],
      };
    });
  }, [topicTree, selectedTopic]);

  const sections: Section[] = useMemo(
    () => sectionsWithFolders.map((entry) => entry.section),
    [sectionsWithFolders]
  );

  const sectionFolders = useMemo(() => {
    const map: Record<string, ContentTreeFolder[]> = {};
    sectionsWithFolders.forEach(({ section, folders }) => {
      map[section.id] = folders ?? [];
    });
    return map;
  }, [sectionsWithFolders]);

  const folderEditInitialValues = useMemo(() => {
    if (!folderToEdit) {
      return undefined;
    }

    return {
      arabicName: folderToEdit.folder.name_ar,
      englishName: folderToEdit.folder.name_en,
    };
  }, [folderToEdit]);

  const isSectionsLoading = isTopicTreeLoading || isTopicTreeFetching;

  const resetSectionDialogState = () => {
    setSectionFormErrors({});
    setSectionParentTopic(null);
  };

  const resetFolderDialogState = () => {
    setFolderFormErrors({});
    setFolderParentContext(null);
  };

  const translateApiError = (errorMessage: string): string => {
    const lowerMessage = errorMessage.toLowerCase();

    if (
      lowerMessage.includes('already exists') &&
      lowerMessage.includes('english name')
    ) {
      return t('validation.nameEnAlreadyExists');
    }

    if (
      lowerMessage.includes('already exists') &&
      lowerMessage.includes('arabic name')
    ) {
      return t('validation.nameArAlreadyExists');
    }

    return errorMessage;
  };

  const handleValidationError = (error: unknown) => {
    if (
      error &&
      typeof error === 'object' &&
      'status' in error &&
      (error as { status: number }).status === 400 &&
      'error' in error
    ) {
      const apiErrors = (error as { error: unknown }).error as {
        name_ar?: string | string[];
        name_en?: string | string[];
      };
      const formattedErrors: typeof formErrors = {};

      if (apiErrors.name_ar) {
        const errorMessages = Array.isArray(apiErrors.name_ar)
          ? apiErrors.name_ar
          : [apiErrors.name_ar as string];
        formattedErrors.arabicName = errorMessages.map(translateApiError);
      }
      if (apiErrors.name_en) {
        const errorMessages = Array.isArray(apiErrors.name_en)
          ? apiErrors.name_en
          : [apiErrors.name_en as string];
        formattedErrors.englishName = errorMessages.map(translateApiError);
      }

      setFormErrors(formattedErrors);
    }
  };

  const mapNameValidationErrors = <
    T extends {
      status: number;
      error?: { name_ar?: unknown; name_en?: unknown };
    },
  >(
    response: T,
    setErrors: React.Dispatch<
      React.SetStateAction<{
        arabicName?: string[];
        englishName?: string[];
      }>
    >
  ) => {
    if (response?.status !== 400 || !response?.error) {
      return;
    }

    const apiErrors = response.error;
    const formattedErrors: {
      arabicName?: string[];
      englishName?: string[];
    } = {};

    if (apiErrors.name_ar) {
      const errorMessages = Array.isArray(apiErrors.name_ar)
        ? apiErrors.name_ar
        : [apiErrors.name_ar as string];
      formattedErrors.arabicName = errorMessages.map(translateApiError);
    }

    if (apiErrors.name_en) {
      const errorMessages = Array.isArray(apiErrors.name_en)
        ? apiErrors.name_en
        : [apiErrors.name_en as string];
      formattedErrors.englishName = errorMessages.map(translateApiError);
    }

    setErrors(formattedErrors);
  };

  const handleSectionValidationError = (response: CreateSectionApiResponse) => {
    mapNameValidationErrors(response, setSectionFormErrors);
  };

  const handleSectionEditValidationError = (
    response: UpdateSectionApiResponse
  ) => {
    mapNameValidationErrors(response, setSectionEditFormErrors);
  };

  useEffect(() => {
    if (topicTree?.sections && topicTree.sections.length > 0) {
      const topicFromTree = topics.find((topic) => topic.id === topicTree.id);
      if (topicFromTree) {
        setSelectedTopic(topicFromTree);
      }
    }
  }, [topicTree, topics]);

  useEffect(() => {
    if (topics.length > 0 && selectedTopic === null) {
      const firstTopic = topics[0];
      if (firstTopic) {
        setSelectedTopic(firstTopic);
        setSelectedSection(null);
      }
    }
  }, [topics, selectedTopic]);

  useEffect(() => {
    if (
      selectedSection &&
      !sections.some((section) => section.id === selectedSection.id)
    ) {
      setSelectedSection(null);
    }
  }, [sections, selectedSection]);

  useEffect(() => {
    if (selectedSection) {
      const trimmedArabic = selectedSection.description_ar?.trim() || '';
      const trimmedEnglish = selectedSection.description_en?.trim() || '';

      setSectionArabicSummary(trimmedArabic);
      setSectionEnglishSummary(trimmedEnglish);
      setInitialSectionArabicSummary(trimmedArabic);
      setInitialSectionEnglishSummary(trimmedEnglish);
    } else {
      setSectionArabicSummary('');
      setSectionEnglishSummary('');
      setInitialSectionArabicSummary('');
      setInitialSectionEnglishSummary('');
    }
  }, [selectedSection]);

  useEffect(() => {
    if (pendingTopicId && topics.length > 0) {
      const newTopic = topics.find(
        (t) => t.id.toString() === pendingTopicId.toString()
      );
      if (newTopic) {
        setSelectedTopic(newTopic);
        setSelectedSection(null);
        setPendingTopicId(null);
      }
    }
  }, [topics, pendingTopicId]);

  useEffect(() => {
    if (selectedTopic && topics.length > 0) {
      const topicExists = topics.some((t) => t.id === selectedTopic.id);
      if (!topicExists) {
        const firstTopic = topics[0];
        if (firstTopic) {
          setSelectedTopic(firstTopic);
          setSelectedSection(null);
        } else {
          setSelectedTopic(null);
          setSelectedSection(null);
        }
      }
    } else if (selectedTopic && topics.length === 0) {
      setSelectedTopic(null);
      setSelectedSection(null);
    }
  }, [topics, selectedTopic]);

  useEffect(() => {
    if (selectedTopic) {
      setArabicSummary(selectedTopic.description_ar || '');
      setEnglishSummary(selectedTopic.description_en || '');
    } else {
      setArabicSummary('');
      setEnglishSummary('');
    }
  }, [selectedTopic]);

  const createTopicMutation = useCreateTopic({
    onSuccess: (newTopicId: string) => {
      setPendingTopicId(newTopicId.toString());
      setIsDialogOpen(false);
      setFormErrors({});
      setTopicToEdit(null);
    },
    onError: handleValidationError,
  });

  const updateTopicMutation = useUpdateTopic({
    onSuccess: (updatedTopic) => {
      if (selectedTopic && selectedTopic.id === updatedTopic.id) {
        setSelectedTopic(updatedTopic);
      }
      setIsDialogOpen(false);
      setFormErrors({});
      setTopicToEdit(null);
    },
    onError: handleValidationError,
  });

  const updateDescriptionMutation = useUpdateTopic({
    suppressSuccessToast: true,
    onSuccess: (updatedTopic) => {
      if (selectedTopic && selectedTopic.id === updatedTopic.id) {
        setSelectedTopic(updatedTopic);
      }
      setArabicSummary(updatedTopic.description_ar || '');
      setEnglishSummary(updatedTopic.description_en || '');
    },
    onError: (error) => {
      console.error('Failed to update topic descriptions:', error);
    },
  });

  const createSectionMutation = useCreateSection({
    onSuccess: () => {
      setIsSectionDialogOpen(false);
      resetSectionDialogState();
    },
    onValidationError: (response) => {
      handleSectionValidationError(response);
    },
  });

  const updateSectionNamesMutation = useUpdateSection({
    onSuccess: (updatedSection) => {
      setIsSectionEditDialogOpen(false);
      setSectionEditFormErrors({});
      setSectionToEdit(null);

      if (selectedSection && selectedSection.id === updatedSection.id) {
        setSelectedSection(updatedSection);
      }
    },
    onValidationError: (response) => {
      handleSectionEditValidationError(response);
    },
  });

  const updateSectionDescriptionMutation = useUpdateSection({
    onSuccess: (updatedSection) => {
      const trimmedArabic = updatedSection.description_ar?.trim() || '';
      const trimmedEnglish = updatedSection.description_en?.trim() || '';

      setSectionArabicSummary(trimmedArabic);
      setSectionEnglishSummary(trimmedEnglish);
      setInitialSectionArabicSummary(trimmedArabic);
      setInitialSectionEnglishSummary(trimmedEnglish);

      if (selectedSection && selectedSection.id === updatedSection.id) {
        setSelectedSection(updatedSection);
      }
    },
    onValidationError: (response) => {
      const errorPayload = response.error ?? {};
      const messages = Object.values(errorPayload).flat();
      const firstMessage =
        typeof messages[0] === 'string'
          ? (messages[0] as string)
          : t('errors.validationMessage', {
              defaultValue: 'Please check your input and try again.',
            });
      showToast(
        'error',
        t('errors.validationTitle', { defaultValue: 'Validation Error' }),
        firstMessage
      );
    },
  });

  const createFolderMutation = useCreateFolder({
    onSuccess: () => {
      setIsFolderDialogOpen(false);
      resetFolderDialogState();
    },
    onValidationError: (response) => {
      mapNameValidationErrors(response, setFolderFormErrors);
    },
  });

  const updateFolderMutation = useUpdateFolder({
    onSuccess: () => {
      setIsFolderEditDialogOpen(false);
      setFolderEditFormErrors({});
      setFolderToEdit(null);
    },
    onValidationError: (response) => {
      mapNameValidationErrors(response, setFolderEditFormErrors);
    },
  });

  const { showLoading, hideLoading } = useLoadingOverlay();

  useEffect(() => {
    const isMutating =
      createTopicMutation.isPending ||
      updateTopicMutation.isPending ||
      updateDescriptionMutation.isPending ||
      createSectionMutation.isPending ||
      createFolderMutation.isPending ||
      updateSectionNamesMutation.isPending ||
      updateSectionDescriptionMutation.isPending ||
      createSectionMetadataMutation.isPending ||
      updateSectionMetadataMutation.isPending ||
      updateFolderMutation.isPending;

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
    createSectionMutation.isPending,
    createFolderMutation.isPending,
    updateSectionNamesMutation.isPending,
    updateSectionDescriptionMutation.isPending,
    createSectionMetadataMutation.isPending,
    updateSectionMetadataMutation.isPending,
    updateFolderMutation.isPending,
    showLoading,
    hideLoading,
  ]);

  const handleAddMainTopic = (arabicName: string, englishName: string) => {
    setFormErrors({});

    const schema = createTopicNamesSchema(t);
    const validatedFields = schema.safeParse({
      arabicName: arabicName.trim(),
      englishName: englishName.trim(),
    });

    if (!validatedFields.success) {
      setFormErrors(z.flattenError(validatedFields.error).fieldErrors);
    } else {
      if (topicToEdit) {
        updateTopicMutation.mutate({
          id: topicToEdit.id,
          name_ar: validatedFields.data.arabicName,
          name_en: validatedFields.data.englishName,
        });
      } else {
        createTopicMutation.mutate({
          name_ar: validatedFields.data.arabicName,
          name_en: validatedFields.data.englishName,
        });
      }
    }
  };

  const handleTopicSelect = (topic: Topic) => {
    setSelectedTopic(topic);
    setSelectedSection(null);
  };

  const handleSectionDialogOpen = (topic: Topic) => {
    setSectionParentTopic(topic);
    setSectionFormErrors({});
    setIsSectionDialogOpen(true);
  };

  const handleSectionSelect = (section: Section) => {
    setSelectedSection(section);
  };

  const handleFolderDialogOpen = (section: Section) => {
    const parentTopic =
      topics.find((topic) => topic.id === section.parent) || selectedTopic;

    if (!parentTopic) {
      showToast(
        'error',
        t('errors.notFoundTitle', { defaultValue: 'Not Found' }),
        t('errors.topicNotFoundMessage', { defaultValue: 'Topic not found.' })
      );
      return;
    }

    setFolderParentContext({ topic: parentTopic, section });
    setFolderFormErrors({});
    setIsFolderDialogOpen(true);
  };

  const handleFolderEdit = (section: Section, folder: ContentTreeFolder) => {
    setFolderToEdit({ section, folder });
    setFolderEditFormErrors({});
    setIsFolderEditDialogOpen(true);
  };

  const handleFolderDelete = (section: Section, folder: ContentTreeFolder) => {
    setFolderToDelete({ section, folder });
    setIsFolderDeleteDialogOpen(true);
  };

  const handleSectionEdit = (section: Section) => {
    setSectionToEdit(section);
    setSectionEditFormErrors({});
    setIsSectionEditDialogOpen(true);
  };

  const handleSectionDelete = (section: Section) => {
    setSectionToDelete(section);
    setIsSectionDeleteDialogOpen(true);
  };

  const handleAddSection = (arabicName: string, englishName: string) => {
    setSectionFormErrors({});

    const schema = createTopicNamesSchema(t);
    const validatedFields = schema.safeParse({
      arabicName: arabicName.trim(),
      englishName: englishName.trim(),
    });

    if (!validatedFields.success) {
      setSectionFormErrors(z.flattenError(validatedFields.error).fieldErrors);
      return;
    }

    if (!sectionParentTopic) {
      return;
    }

    createSectionMutation.mutate({
      topicId: sectionParentTopic.id.toString(),
      name_ar: validatedFields.data.arabicName,
      name_en: validatedFields.data.englishName,
    });
  };

  const handleAddFolder = (arabicName: string, englishName: string) => {
    setFolderFormErrors({});

    const schema = createTopicNamesSchema(t);
    const validatedFields = schema.safeParse({
      arabicName: arabicName.trim(),
      englishName: englishName.trim(),
    });

    if (!validatedFields.success) {
      setFolderFormErrors(z.flattenError(validatedFields.error).fieldErrors);
      return;
    }

    if (!folderParentContext) {
      return;
    }

    createFolderMutation.mutate({
      topicId: folderParentContext.topic.id.toString(),
      sectionId: folderParentContext.section.id.toString(),
      name_ar: validatedFields.data.arabicName,
      name_en: validatedFields.data.englishName,
    });
  };

  const handleUpdateFolderNames = (arabicName: string, englishName: string) => {
    setFolderEditFormErrors({});

    const schema = createTopicNamesSchema(t);
    const validatedFields = schema.safeParse({
      arabicName: arabicName.trim(),
      englishName: englishName.trim(),
    });

    if (!validatedFields.success) {
      setFolderEditFormErrors(
        z.flattenError(validatedFields.error).fieldErrors
      );
      return;
    }

    if (!folderToEdit) {
      return;
    }

    updateFolderMutation.mutate({
      topicId: folderToEdit.section.parent.toString(),
      sectionId: folderToEdit.section.id.toString(),
      folderId: folderToEdit.folder.id.toString(),
      name_ar: validatedFields.data.arabicName,
      name_en: validatedFields.data.englishName,
    });
  };

  const handleUpdateSectionNames = (
    arabicName: string,
    englishName: string
  ) => {
    setSectionEditFormErrors({});

    const schema = createTopicNamesSchema(t);
    const validatedFields = schema.safeParse({
      arabicName: arabicName.trim(),
      englishName: englishName.trim(),
    });

    if (!validatedFields.success) {
      setSectionEditFormErrors(
        z.flattenError(validatedFields.error).fieldErrors
      );
      return;
    }

    if (!sectionToEdit) {
      return;
    }

    updateSectionNamesMutation.mutate({
      topicId: sectionToEdit.parent.toString(),
      sectionId: sectionToEdit.id.toString(),
      name_ar: validatedFields.data.arabicName,
      name_en: validatedFields.data.englishName,
    });
  };

  const handleDescriptionUpdate = (
    description_ar: string,
    description_en: string
  ) => {
    if (!selectedTopic) return;

    updateDescriptionMutation.mutate({
      id: selectedTopic.id,
      name_ar: selectedTopic.name_ar,
      name_en: selectedTopic.name_en,
      description_ar: description_ar.trim() || null,
      description_en: description_en.trim() || null,
    });
  };

  const handleSectionDescriptionUpdate = (
    description_ar: string | null,
    description_en: string | null
  ) => {
    if (!selectedSection) return;

    updateSectionDescriptionMutation.mutate({
      topicId: selectedSection.parent.toString(),
      sectionId: selectedSection.id.toString(),
      description_ar,
      description_en,
    });
  };

  const handleSectionDeleteSuccess = () => {
    if (sectionToDelete && selectedSection?.id === sectionToDelete.id) {
      setSelectedSection(null);
    }
    setSectionToDelete(null);
    setFolderToEdit(null);
    setFolderToDelete(null);
    setIsFolderEditDialogOpen(false);
    setIsFolderDeleteDialogOpen(false);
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
    if (
      selectedTopic &&
      topicToDelete &&
      selectedTopic.id === topicToDelete.id
    ) {
      const deletedIndex = topics.findIndex((t) => t.id === topicToDelete.id);
      const remainingTopics = topics.filter((t) => t.id !== topicToDelete.id);

      if (remainingTopics.length > 0) {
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
        setSelectedTopic(null);
      }
    }
    setTopicToDelete(null);
  };

  return (
    <>
      <div className="w-full pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 bg-neutral-white px-6 py-9 rounded-[16px]">
          <h1 className="text-[2rem] sm:text-3xl md:text-4xl font-bold text-brand-primary">
            {t('title')}
          </h1>
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="bg-brand-primary hover:bg-brand-primary/70 text-neutral-white font-normal rounded-sm cursor-pointer"
          >
            <Plus size={20} />
            <span className="text-sm font-medium">{t('addMainTopic')}</span>
          </Button>
        </div>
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
        <DeleteTopicDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          topic={topicToDelete}
          onSuccess={handleDeleteSuccess}
        />
        <AddItemDialog
          open={isSectionDialogOpen}
          onOpenChange={(open) => {
            setIsSectionDialogOpen(open);
            if (!open) {
              resetSectionDialogState();
            }
          }}
          title={t('addNewSubTopic')}
          arabicLabel={t('nameInArabic')}
          englishLabel={t('nameInEnglish')}
          arabicPlaceholder="موضوع فرعي"
          englishPlaceholder="Subtopic"
          actionButtonText={t('add')}
          cancelButtonText={t('cancel')}
          onAction={handleAddSection}
          errors={sectionFormErrors}
          isSubmitting={createSectionMutation.isPending}
        />
        <AddItemDialog
          open={isFolderDialogOpen}
          onOpenChange={(open) => {
            setIsFolderDialogOpen(open);
            if (!open) {
              resetFolderDialogState();
            }
          }}
          title={t('addNewFolder')}
          arabicLabel={t('nameInArabic')}
          englishLabel={t('nameInEnglish')}
          arabicPlaceholder="مجلد"
          englishPlaceholder="Folder"
          actionButtonText={t('add')}
          cancelButtonText={t('cancel')}
          onAction={handleAddFolder}
          errors={folderFormErrors}
          isSubmitting={createFolderMutation.isPending}
        />
        <AddItemDialog
          open={isSectionEditDialogOpen}
          onOpenChange={(open) => {
            setIsSectionEditDialogOpen(open);
            if (!open) {
              setSectionEditFormErrors({});
              setSectionToEdit(null);
            }
          }}
          title={t('editSubTopic')}
          arabicLabel={t('nameInArabic')}
          englishLabel={t('nameInEnglish')}
          arabicPlaceholder="موضوع فرعي"
          englishPlaceholder="Subtopic"
          actionButtonText={t('update')}
          cancelButtonText={t('cancel')}
          onAction={handleUpdateSectionNames}
          initialValues={
            sectionToEdit
              ? {
                  arabicName: sectionToEdit.name_ar,
                  englishName: sectionToEdit.name_en,
                }
              : undefined
          }
          errors={sectionEditFormErrors}
          isSubmitting={updateSectionNamesMutation.isPending}
        />
        <AddItemDialog
          open={isFolderEditDialogOpen}
          onOpenChange={(open) => {
            setIsFolderEditDialogOpen(open);
            if (!open) {
              setFolderEditFormErrors({});
              setFolderToEdit(null);
            }
          }}
          title={t('editFolder')}
          arabicLabel={t('nameInArabic')}
          englishLabel={t('nameInEnglish')}
          arabicPlaceholder="مجلد"
          englishPlaceholder="Folder"
          actionButtonText={t('update')}
          cancelButtonText={t('cancel')}
          onAction={handleUpdateFolderNames}
          initialValues={folderEditInitialValues}
          errors={folderEditFormErrors}
          isSubmitting={updateFolderMutation.isPending}
        />
        <DeleteSectionDialog
          open={isSectionDeleteDialogOpen}
          onOpenChange={(open) => {
            setIsSectionDeleteDialogOpen(open);
            if (!open) {
              setSectionToDelete(null);
            }
          }}
          section={sectionToDelete}
          onSuccess={handleSectionDeleteSuccess}
        />
        <DeleteFolderDialog
          open={isFolderDeleteDialogOpen}
          onOpenChange={(open) => {
            setIsFolderDeleteDialogOpen(open);
            if (!open) {
              setFolderToDelete(null);
            }
          }}
          folder={folderToDelete?.folder ?? null}
          topicId={folderToDelete?.section.parent ?? null}
          sectionId={folderToDelete?.section.id ?? null}
          onSuccess={() => {
            setFolderToDelete(null);
          }}
        />
        <div className="bg-neutral-white rounded-lg shadow-md overflow-hidden overflow-x-auto">
          <MainTopicsSlider
            topics={topics}
            isLoading={isLoading}
            selectedTopic={selectedTopic}
            onTopicSelect={handleTopicSelect}
            onTopicEdit={handleTopicEdit}
            onTopicDelete={handleTopicDelete}
          />

          <ResizablePanelGroup
            direction="horizontal"
            className="hidden lg:flex relative w-full min-w-0"
          >
            <ResizablePanel
              defaultSize={33.33}
              minSize={25}
              maxSize={70}
              className="flex flex-col relative min-w-0"
            >
              <TopicTreePanel
                selectedTopic={selectedTopic}
                sections={sections}
                sectionFolders={sectionFolders}
                selectedSection={selectedSection}
                isSectionsLoading={isSectionsLoading}
                onAddSection={handleSectionDialogOpen}
                onTopicSelect={handleTopicSelect}
                onSectionSelect={handleSectionSelect}
                onSectionAddFolder={handleFolderDialogOpen}
                onTopicEdit={handleTopicEdit}
                onTopicDelete={handleTopicDelete}
                onSectionEdit={handleSectionEdit}
                onSectionDelete={handleSectionDelete}
                onFolderEdit={handleFolderEdit}
                onFolderDelete={handleFolderDelete}
              />
            </ResizablePanel>

            <ResizableHandle withHandle className="bg-neutral-silver-gray" />

            <ResizablePanel
              defaultSize={66.67}
              minSize={30}
              maxSize={85}
              className="flex flex-col min-w-0"
            >
              <TopicDetailsPanel
                selectedTopic={selectedTopic}
                selectedSection={selectedSection}
                locale={locale}
                arabicSummary={arabicSummary}
                englishSummary={englishSummary}
                onArabicSummaryChange={setArabicSummary}
                onEnglishSummaryChange={setEnglishSummary}
                onDescriptionUpdate={handleDescriptionUpdate}
                isUpdatingDescription={updateDescriptionMutation.isPending}
                sectionArabicSummary={sectionArabicSummary}
                sectionEnglishSummary={sectionEnglishSummary}
                initialSectionArabicSummary={initialSectionArabicSummary}
                initialSectionEnglishSummary={initialSectionEnglishSummary}
                onSectionArabicSummaryChange={setSectionArabicSummary}
                onSectionEnglishSummaryChange={setSectionEnglishSummary}
                onSectionDescriptionUpdate={handleSectionDescriptionUpdate}
                isUpdatingSectionDescription={
                  updateSectionDescriptionMutation.isPending
                }
              />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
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
  );
}
