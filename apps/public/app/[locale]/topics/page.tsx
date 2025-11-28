'use client';
import Image from 'next/image';
import { Building2, ChartLine, Settings } from 'lucide-react';
import { useTopics } from '@/lib/hooks/useTopics';
import type { Topic } from '@/lib/types/topic';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@jindc/ui/components/skeleton';
import MainSectors from '@/components/mainSectors';
import { useStatistics } from '@/lib/hooks/useStatistics';
import {
  Breadcrumb,
  BreadcrumbSeparator,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from '@jindc/ui/components/breadcrumb';
export default function MainTopicsPage() {
  const { i18n, t } = useTranslation('mainTopics');
  const language = i18n.language as 'en' | 'ar';
  const { data: topics, isLoading } = useTopics();
  const { data: statistics, isLoading: isLoadingStatistics } = useStatistics();
  const mainTopics: Topic[] = (topics || []).map((topic: Topic) => {
    const name = language === 'ar' ? topic.name_ar : topic.name_en;
    const apiURL = process.env.NEXT_PUBLIC_BASE_BACKEND_API;
    const background = `${apiURL}${topic.topic_metadata?.banner}`;
    const description =
      language === 'ar' ? topic.description_ar : topic.description_en || '';
    // Get icon from topic_metadata, fallback to 'list' if not available
    const topicIcon = topic.topic_metadata?.icon || 'list';
    const mainTopic: Topic = {
      ...topic,
      name: name,
      icon: topicIcon,
      banner: background,
      description: description || '',
    };
    return mainTopic;
  });
  const mainData = [
    {
      name: t('topicsCount'),
      icon: (
        <Image src="/mainTopic.png" alt="Main Topic" width={36} height={36} />
      ),
      value: statistics?.topics_count || 0,
    },
    {
      name: t('publishedDatasetsCount'),
      icon: (
        <ChartLine width={36} height={36} color="#22C55E" strokeWidth={1.5} />
      ),
      value: statistics?.published_datasets_count || 0,
    },
    {
      name: t('lastTopicYear'),
      icon: <Settings width={36} height={36} color="#F97316" strokeWidth={2} />,
      value: statistics?.last_topic_year || 0,
    },
    {
      name: t('governoratesCount'),
      icon: (
        <Building2 width={36} height={36} color="#F07070" strokeWidth={2} />
      ),
      value: statistics?.governorates_count || 0,
    },
  ];

  return (
    <div className="min-h-screen w-[90%] py-15 mx-auto">
      <div className="flex flex-col gap-6 w-full">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">{t('homepage')}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />

            <BreadcrumbItem>
              <BreadcrumbPage>{t('mainTopics')}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex flex-col gap-4 bg-white dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow justify-between w-full p-6 pt-9 md:min-h-[349px] rounded-lg mx-auto">
          <div className="flex items-center gap-2">
            <Image
              src="/mainTopic2.png"
              alt="Main Topics"
              width={35}
              height={35}
            />
            <span className="text-4xl font-bold text-brand-steel dark:text-neutral-white">
              {t('mainTopics')}
            </span>
          </div>
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
              {isLoadingStatistics
                ? // Skeleton loading state
                  Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex flex-col items-center justify-center gap-4 bg-white dark:bg-gradient-dark rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-drop-shadow dark:border-border-primary30 dark:border p-10 text-center"
                    >
                      <Skeleton className="w-9 h-9 rounded-full" />
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                  ))
                : mainData.map((item) => (
                    <div
                      key={item.name}
                      className="flex flex-col items-center justify-center gap-4 bg-white dark:bg-gradient-dark dark:border-2 dark:border-border-primary rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-drop-shadow  p-10 text-center transition-transform duration-200 hover:shadow-lg dark:hover:shadow-drop-shadow hover:-translate-y-0.5"
                    >
                      {item.icon}
                      <div className="text-sm font-medium text-neutral-dark-neutral dark:text-neutral-white">
                        {item.name}
                      </div>
                      <div className="text-3xl font-semibold text-neutral-dark-black dark:text-neutral-white">
                        {item.value}
                      </div>
                    </div>
                  ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center justify-centers gap-4 w-full">
          <div className="pt-10">
            <span className="text-3xl font-bold text-brand-steel dark:text-neutral-white">
              {' '}
              {t('chooseTopic')}
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-6 w-full">
            {isLoading ? (
              // Skeleton loading state
              Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="w-full group sm:w-[calc(50%-0.75rem)] lg:w-[calc(24%-0.75rem)]"
                >
                  <div className="flex flex-col bg-neutral-white/50 dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow h-full min-h-[290px] justify-between rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.08)] overflow-hidden">
                    <Skeleton className="w-full h-44" />
                    <div className="flex flex-col items-center text-center px-6 py-8 gap-6">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                      <Skeleton className="h-10 w-32 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))
            ) : mainTopics.length > 0 ? (
              mainTopics.map((topic) => (
                <div
                  key={topic.id}
                  className="w-full group sm:w-[calc(50%-0.75rem)] lg:w-[calc(24%-0.75rem)]"
                >
                  <MainSectors
                    background={topic.banner || ''}
                    icon={topic?.icon || 'list'}
                    name={topic?.name}
                    description={topic?.description || ''}
                    id={topic.id}
                  />
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center gap-4">
                <p className="text-2xl font-bold text-brand-steel dark:text-neutral-white">
                  {i18n.language === 'ar'
                    ? 'لا يوجد بيانات حاليا'
                    : 'No data available currently'}{' '}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
