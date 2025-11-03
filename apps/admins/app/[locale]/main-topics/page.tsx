'use client';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, File, GitBranch, FileText } from 'lucide-react';
import AddItemDialog from '@/components/main-topic/AddItemDialog';
import MainTopicCard from '@/components/main-topic/MainTopicCard';
import { Spinner } from '@jindc/ui/components/spinner';
import { useTopics } from '@/lib/hooks/topics/useTopics';
import { useToastHttpHandler } from '@/lib/hooks/useToastHttpHandler';
import type { Topic } from '@/lib/actions/topic-actions';

export default function MainTopicsPage() {
  const { t } = useTranslation('layout');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  const { data: topics = [], isLoading, error, isError } = useTopics();

  // Select first topic when topics are loaded
  useEffect(() => {
    if (topics.length > 0 && selectedTopic === null) {
      const firstTopic = topics[0];
      if (firstTopic) {
        setSelectedTopic(firstTopic);
      }
    }
  }, [topics, selectedTopic]);

  // Handle errors from React Query
  useEffect(() => {
    if (isError && error) {
      const errorWithStatus = error as Error & {
        status?: number;
        response?: { status: number };
      };
      const status = errorWithStatus.status || 500;

      // Handle different status codes
      switch (status) {
        case 401:
          handleResponseLike({ status: 401 }, {});
          break;
        case 403:
          handleResponseLike(
            { status: 403 },
            {
              on403TitleKey: 'errors.noPermissionTitle',
              on403MessageKey: 'errors.noPermissionMessage',
            }
          );
          break;
        case 404:
          showToast(
            'error',
            t('errors.notFoundTitle', { defaultValue: 'Not Found' }),
            t('errors.notFoundMessage', {
              defaultValue: 'Topics endpoint not found.',
            })
          );
          break;
        case 429:
          showToast(
            'warning',
            t('errors.rateLimitTitle', { defaultValue: 'Rate Limit Exceeded' }),
            t('errors.rateLimitMessage', {
              defaultValue: 'Too many requests. Please try again later.',
            })
          );
          break;
        case 500:
          showToast(
            'error',
            t('errors.serverErrorTitle', { defaultValue: 'Server Error' }),
            t('errors.serverErrorMessage', {
              defaultValue:
                'An internal server error occurred. Please try again later.',
            })
          );
          break;
        default:
          handleException(error);
      }
    }
  }, [isError, error, handleResponseLike, handleException, showToast, t]);

  const handleAddMainTopic = (arabicName: string, englishName: string) => {
    // TODO: Handle form submission
    console.log('Adding main topic:', { arabicName, englishName });
    setIsDialogOpen(false);
  };

  const handleTopicSelect = (topic: Topic) => {
    setSelectedTopic(topic);
  };

  const handleTopicEdit = (topic: Topic) => {
    // TODO: Implement edit functionality
    console.log('Editing topic:', topic);
  };

  const handleTopicDelete = (topic: Topic) => {
    // TODO: Implement delete functionality
    console.log('Deleting topic:', topic);
  };

  return (
    <div className="w-full pb-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 bg-neutral-white px-6 py-9 rounded-[16px]">
        {/* Page Title */}
        <h1 className="text-[2rem] sm:text-3xl md:text-4xl font-bold text-brand-primary">
          {t('mainTopics.title')}
        </h1>
        {/* Add Main Topic Button - Mobile First */}
        <button
          onClick={() => setIsDialogOpen(true)}
          className="flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-steel text-neutral-white font-normal px-4 py-2 rounded-sm transition-colors duration-200 cursor-pointer"
        >
          <Plus size={20} />
          <span className="text-sm font-medium">
            {t('mainTopics.addMainTopic')}
          </span>
        </button>
      </div>
      {/* Add Main Topic Dialog */}
      <AddItemDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title={t('mainTopics.addNewMainTopic')}
        arabicLabel={t('mainTopics.nameInArabic')}
        englishLabel={t('mainTopics.nameInEnglish')}
        arabicPlaceholder="اقتصاد"
        englishPlaceholder="Economic"
        addButtonText={t('mainTopics.add')}
        cancelButtonText={t('mainTopics.cancel')}
        onAdd={handleAddMainTopic}
      />
      {/* Main Content Area */}
      <div className="bg-neutral-white rounded-lg shadow-md overflow-hidden">
        {/* Section 1: Main Topics Area (Full Width - Top) */}
        <div className="p-6 sm:p-8 min-h-[188px]">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Spinner className="size-8 text-brand-primary" />
            </div>
          ) : topics.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-4">
              <div className="flex gap-2 justify-center items-center mb-4">
                <File className="w-16 h-16 text-neutral-silver-gray" />
                <p className="text-neutral-rich-black text-sm sm:text-base">
                  {t('mainTopics.noMainTopics')}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4">
              {/* Main Topic Cards */}
              <div className="flex gap-4 flex-1">
                {topics.map((topic) => (
                  <MainTopicCard
                    key={topic.id}
                    topic={topic}
                    isActive={selectedTopic?.id === topic.id}
                    onSelect={handleTopicSelect}
                    onEdit={handleTopicEdit}
                    onDelete={handleTopicDelete}
                  />
                ))}
              </div>
            </div>
          )}
          <div className="w-[95%] mx-auto border-b border-neutral-silver-gray mt-4"></div>
        </div>

        {/* Section 2 & 3: Two-column layout - Left (Details) and Right (Tree) */}
        <div className="flex flex-col lg:flex-row relative">
          {/* Right Section - Selected Main Topic Tree (1/3 width) */}
          <div className="w-full lg:w-1/3 p-4 sm:p-6 lg:p-8 min-h-[300px] sm:min-h-[400px] lg:min-h-[485px] flex flex-col items-center justify-center relative">
            {/* Left border line that starts from top and stops before bottom - only on desktop */}
            <div className="hidden lg:block absolute ar:left-0 en:right-0 top-0 bottom-8 w-px bg-neutral-silver-gray"></div>
            <div className="text-center w-full">
              <GitBranch className="w-12 h-12 sm:w-16 sm:h-16 text-neutral-silver-gray mx-auto mb-3 sm:mb-4" />
              <p className="text-neutral-rich-black text-xs sm:text-sm lg:text-base mb-3 sm:mb-4 px-2">
                {t('mainTopics.noTopicSelected')}
              </p>

              {/* Sub Topics Button */}
              <button
                disabled
                className="flex items-center justify-center gap-2 bg-neutral-light-grey text-neutral-silver-gray px-4 py-2 rounded-sm transition-colors duration-200 w-full sm:w-auto mx-auto cursor-not-allowed"
              >
                <Plus size={18} className="sm:w-5 sm:h-5" />
                <span className="text-xs sm:text-sm font-medium">
                  {t('mainTopics.subTopics')}
                </span>
              </button>
            </div>
          </div>
          {/* Left Section - Details of Selected Item (2/3 width) */}
          <div className="w-full lg:w-2/3 p-4 sm:p-6 lg:p-8 min-h-[250px] sm:min-h-[350px] lg:min-h-[400px] flex flex-col items-center justify-center">
            <div className="text-center w-full">
              <FileText className="w-12 h-12 sm:w-16 sm:h-16 text-neutral-silver-gray mx-auto mb-3 sm:mb-4" />
              <p className="text-neutral-rich-black text-xs sm:text-sm lg:text-base mb-2 px-2">
                {t('mainTopics.noSubTopicSelected')}
              </p>
              <p className="text-neutral-rich-black text-xs sm:text-sm lg:text-base mb-2 px-2">
                {t('mainTopics.selectSubTopic')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
