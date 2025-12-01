'use client';

import dynamic from 'next/dynamic';
import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import MainSectors from '@/components/mainSectors';
import { PopulationClockPanel } from '@/components/PopulationClockPanel';
import { GovernorateDetailsPanel } from '@/components/GovernorateDetailsPanel';
import { formatArabicDate } from '@/lib/utils/date-utils';
import { usePopulationClock } from '@/lib/hooks/usePopulationClock';
import '@/styles/animations.css';
import { useTheme } from 'next-themes';
import SearchInput from '@/components/SearchInput';
import EmblaCards from '@jindc/ui/components/slider';
import KpiCard from '@/components/KpiCard';
import MainPageDashboards from '@/components/MainPageDashboards';
import { useTopics } from '@/lib/hooks/useTopics';
// import { useKPIs } from '@/lib/hooks/useKPIs';
import { Skeleton } from '@jindc/ui/components/skeleton';
import type { Topic } from '@/lib/types/topic';

// Dynamically import the map component to avoid SSR issues
const JordanMap = dynamic(
  () =>
    import('@jindc/ui/components/jordan-map').then((mod) => ({
      default: mod.JordanMap,
    })),
  {
    ssr: false,
  }
);

// Default icons for KPIs (since API doesn't return icons)
// const DEFAULT_KPI_ICONS = [
//   'chart-line',
//   'trending-up',
//   'bar-chart',
//   'pie-chart',
//   'activity',
//   'target',
//   'gauge',
//   'arrow-up-right',
//   'arrow-down-right',
//   'dollar-sign',
//   'users',
//   'building',
// ];

// Helper function to get an icon for a KPI based on its ID
// const getKpiIcon = (kpiId: string): string => {
//   // Use the KPI ID to deterministically select an icon
//   const hash = kpiId
//     .split('')
//     .reduce((acc, char) => acc + char.charCodeAt(0), 0);
//   const iconIndex = hash % DEFAULT_KPI_ICONS.length;
//   return DEFAULT_KPI_ICONS[iconIndex] || 'chart-line'; // Fallback to first icon
// };

export default function Home() {
  const { t, i18n } = useTranslation('homepage');
  const language = i18n.language as 'en' | 'ar';
  const { theme } = useTheme();
  const { data: topics, isLoading: isLoadingTopics } = useTopics();
  // const { data: kpis, isLoading: isLoadingKPIs } = useKPIs('main');
  // Memoize mainTopics to prevent infinite rerenders
  // This ensures the array is only recreated when topics or language actually change
  const mainTopics: Topic[] = useMemo(() => {
    if (!topics) return [];

    const apiURL = process.env.NEXT_PUBLIC_BASE_BACKEND_API || '';

    return topics.map((topic: Topic) => {
      const name = language === 'ar' ? topic.name_ar : topic.name_en;

      // Construct full banner URL client-side
      // If banner is already a full URL, use it as is
      // Otherwise, prepend the API base URL
      let background = topic.topic_metadata?.banner || topic.banner || '';
      if (
        background &&
        !background.startsWith('http://') &&
        !background.startsWith('https://')
      ) {
        // Ensure proper path joining (handle leading/trailing slashes)
        const bannerPath = background.startsWith('/')
          ? background
          : `/${background}`;
        background = `${apiURL}${bannerPath}`;
      }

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
  }, [topics, language]);
  const [selectedGovernorate, setSelectedGovernorate] = useState<string | null>(
    null
  );
  const kpiCards = [
    <KpiCard
      key={1}
      selectedIcon="chart-no-axes-combined"
      label={language === 'ar' ? 'معدل البطالة' : 'Unemployment rate'}
      value={21.3 + '%'}
      description={'%' + 21.4}
      trend="down"
    />,
    <KpiCard
      key={2}
      selectedIcon="hand-coins"
      label={
        language === 'ar'
          ? 'نمو الناتج المحلي الاجمالي بالأسعار الثابتة'
          : 'GDP growth at constant prices'
      }
      value={2.8 + '%'}
      description={'%' + 2.7}
      trend="up"
    />,
    <KpiCard
      key={3}
      selectedIcon="scale"
      label={
        language === 'ar'
          ? 'الميزان التجاري- تراكمي'
          : 'Trade balance- cumulative'
      }
      value={language === 'ar' ? '7.2' + ' م.د' : '7.2' + ' BD'}
      description={language === 'ar' ? '7.0' + ' م.د' : '7.0' + ' BD'}
      trend="up"
    />,
    <KpiCard
      key={3}
      selectedIcon="shopping-cart"
      label={language === 'ar' ? 'معدل التضخم' : 'Inflation rate'}
      value={1.87 + '%'}
      description={'%' + 1.86}
      trend="down"
    />,
  ];
  // Helper function to parse numeric value from string (handles formatted numbers like "11,500,000")
  // const parseNumericValue = (
  //   value: string | null | undefined
  // ): number | null => {
  //   if (!value) return null;
  //   // Remove all non-numeric characters except decimal point and minus sign
  //   const cleaned = value.toString().replace(/[^\d.-]/g, '');
  //   const parsed = parseFloat(cleaned);
  //   return isNaN(parsed) ? null : parsed;
  // };

  // Memoize KPI cards to prevent infinite rerenders
  // const kpiCards = useMemo(() => {
  //   if (!kpis || kpis.length === 0) return [];

  //   return kpis.map((kpi) => {
  //     const label = language === 'ar' ? kpi.name_ar : kpi.name_en;
  //     const value = (kpi.value || kpi.last_value || 'N/A') as string;
  //     // const description =
  //     //   language === 'ar' ? kpi.description_ar || '' : kpi.description_en || '';
  //     // Use icon from API, fallback to deterministic icon if not provided
  //     const icon = kpi.icon || getKpiIcon(kpi.id);

  //     // Determine trend based on has_arrow and value comparison
  //     let trend: 'up' | 'down' | null = null;
  //     if (kpi.has_arrow && kpi.value && kpi.last_value) {
  //       const currentValue = parseNumericValue(kpi.value);
  //       const lastValue = parseNumericValue(kpi.last_value);

  //       if (currentValue !== null && lastValue !== null) {
  //         const difference = currentValue - lastValue;
  //         trend = difference > 0 ? 'up' : difference < 0 ? 'down' : null;
  //       }
  //     }

  //     return (
  //       <KpiCard
  //         key={kpi.id}
  //         selectedIcon={icon}
  //         label={label}
  //         value={value}
  //         // description={description}
  //         trend={trend}
  //       />
  //     );
  //   });
  // }, [kpis, language]);
  // Create skeleton loaders for KPIs
  // const kpiSkeletons = useMemo(
  //   () =>
  //     Array.from({ length: 6 }).map((_, index) => (
  //       <div
  //         key={`kpi-skeleton-${index}`}
  //         className="flex flex-col items-center justify-center h-full gap-2 bg-neutral-white/50 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-6 w-full max-w-sm mx-auto"
  //       >
  //         {/* Icon Skeleton */}
  //         <Skeleton className="h-11 w-11 rounded-full" />
  //         {/* Label Skeleton */}
  //         <Skeleton className="h-5 w-32" />
  //         {/* Value Skeleton */}
  //         <Skeleton className="h-10 w-24" />
  //         {/* Description Skeleton */}
  //         <Skeleton className="h-4 w-40" />
  //       </div>
  //     )),
  //   []
  // );

  // Create skeleton loaders for Topics
  const topicSkeletons = useMemo(
    () =>
      Array.from({ length: 4 }).map((_, index) => (
        <div
          key={`topic-skeleton-${index}`}
          className="w-full group h-full min-h-[290px]"
        >
          <div className="flex flex-col bg-neutral-white/50 h-full justify-between rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.08)] overflow-hidden">
            {/* Background Image Area */}
            <div className="relative h-44 overflow-hidden">
              <Skeleton className="absolute inset-0 w-full h-full" />
              {/* Icon Skeleton */}
              <div className="absolute top-4 right-4 z-10">
                <Skeleton className="h-9 w-9 rounded-full" />
              </div>
              {/* Name Skeleton */}
              <div className="absolute bottom-10 left-4 z-10">
                <Skeleton className="h-8 w-32" />
              </div>
            </div>
            {/* Content Area */}
            <div className="flex flex-col items-center text-center px-6 py-8 gap-6">
              {/* Description Skeleton */}
              <Skeleton className="h-4 w-full max-w-xs" />
              <Skeleton className="h-4 w-3/4 max-w-xs" />
              {/* Button Skeleton */}
              <Skeleton className="h-10 w-32 rounded-lg" />
            </div>
          </div>
        </div>
      )),
    []
  );
  // Memoize subData to prevent infinite rerenders
  const subData = useMemo(
    () =>
      mainTopics.map((topic) => (
        <MainSectors
          key={topic.id}
          background={topic.banner || ''}
          icon={topic?.icon || 'list'}
          name={topic?.name}
          description={topic?.description || ''}
          id={topic.id}
        />
      )),
    [mainTopics]
  );
  // Use custom hook for population clock logic
  const {
    totalPopulation,
    malePopulation,
    femalePopulation,
    malePercentage,
    femalePercentage,
    currentDate,
  } = usePopulationClock();

  // Format date for display
  const arabicDate = formatArabicDate(currentDate);

  // Event handlers
  const handleGovernorateClick = (isoCode: string) => {
    setSelectedGovernorate(isoCode);
  };

  const handleClosePanel = () => {
    setSelectedGovernorate(null);
  };

  return (
    <div className="min-h-screen">
      {/* Header Section */}
      <header className="py-4 px-4 sm:py-5 sm:px-6 dark:border-b dark:border-border-primary30">
        <div className="max-w-2xl flex flex-col gap-3 mx-auto">
          <h1 className="text-2xl text-center sm:text-3xl font-medium mx-auto text-brand-primary-royal-blue dark:text-neutral-white mb-2">
            {t('welcome')}
          </h1>
          {/* Search Bar */}
          <SearchInput
            showButton={true}
            showIcon={true}
            ButtonText={t('search')}
            className="shadow-xl"
          />
        </div>
      </header>
      <div className="p-4 sm:p-6 mx-2 sm:mx-4 lg:mx-6">
        {/* Main Content - Map and Side Panel */}
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 mx-auto">
          {/* Side Panel - 1/3 width */}
          <div className="flex flex-col gap-3 w-full dark:bg-gradient-dark lg:w-auto mx-auto lg:mx-0">
            {!selectedGovernorate ? (
              <PopulationClockPanel
                totalPopulation={totalPopulation}
                malePopulation={malePopulation}
                femalePopulation={femalePopulation}
                malePercentage={malePercentage}
                femalePercentage={femalePercentage}
                currentYear={arabicDate.year}
                currentMonth={arabicDate.month}
                currentDay={arabicDate.day}
                currentDate={arabicDate.date}
              />
            ) : (
              selectedGovernorate && (
                <GovernorateDetailsPanel
                  governorateCode={selectedGovernorate}
                  onClose={handleClosePanel}
                />
              )
            )}
          </div>
          {/* Map Section - 2/3 width */}
          <section
            className="flex-1 lg:flex-[2] min-h-[300px] sm:min-h-[400px] lg:min-h-[500px] relative rounded-lg border border-gray-200 overflow-hidden w-full dark:border-border-primary dark:shadow-drop-shadow dark:bg-gradient-dark"
            style={{
              background: 'linear-gradient(270deg, #F8FAFC 0%, #F1F5F9 100%)',
            }}
          >
            <JordanMap
              height="100%"
              width="100%"
              language={language}
              onGovernorateClick={handleGovernorateClick}
              isDark={theme === 'dark'}
            />
          </section>
        </div>
        <div className="flex flex-col gap-2 sm:gap-3 pt-6 sm:pt-8 lg:pt-10">
          <span className="text-xl sm:text-2xl font-medium text-brand-steel dark:text-neutral-white">
            {t('mainKpis')}
          </span>
          <div>
            <EmblaCards data={kpiCards} />
            {/* {isLoadingKPIs ? (
              <EmblaCards data={kpiSkeletons} />
            ) : kpiCards.length > 0 ? (
              <EmblaCards data={kpiCards} />
            ) : null} */}
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:gap-3 pt-6 sm:pt-8 lg:pt-10">
          <span className="text-xl sm:text-2xl font-medium text-brand-steel dark:text-neutral-white">
            {t('mainSectors')}
          </span>
          <div className="flex gap-2 sm:gap-4">
            {isLoadingTopics ? (
              <EmblaCards data={topicSkeletons} />
            ) : subData.length > 0 ? (
              <EmblaCards data={subData} />
            ) : null}
          </div>
        </div>
        <div
          className="flex flex-col gap-2 sm:gap-3 pt-6 sm:pt-8 lg:pt-10"
          id="national-statistics"
        >
          <span className="text-xl sm:text-2xl font-medium text-brand-steel dark:text-neutral-white">
            {t('NationalStatistics')} - {t('kingdom')}
          </span>
          <div>
            <MainPageDashboards />
          </div>
        </div>
      </div>
    </div>
  );
}
