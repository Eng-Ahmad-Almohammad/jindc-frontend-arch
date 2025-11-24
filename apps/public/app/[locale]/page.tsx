'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import MainSectors from '@/components/mainSectors';
import { PopulationClockPanel } from '@/components/PopulationClockPanel';
import { GovernorateDetailsPanel } from '@/components/GovernorateDetailsPanel';
import { formatArabicDate } from '@/lib/utils/date-utils';
import { usePopulationClock } from '@/lib/hooks/usePopulationClock';
import '@/styles/animations.css';

import SearchInput from '@/components/SearchInput';
import EmblaCards from '@jindc/ui/components/slider';
import KpiCard from '@/components/KpiCard';
import ChartsSection from '@/components/chartsSection';
import { useTopics } from '@/lib/hooks/useTopics';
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

export default function Home() {
  const { t, i18n } = useTranslation('homepage');
  const language = i18n.language as 'en' | 'ar';
  const { data: topics } = useTopics();
  console.log('topics', topics);
  const mainTopics: Topic[] = (topics || []).map((topic: Topic) => {
    const name = language === 'ar' ? topic.name_ar : topic.name_en;
    const apiURL = process.env.NEXT_PUBLIC_BASE_BACKEND_API;
    console.log('apiURL', apiURL);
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
  console.log('mainTopics', mainTopics);
  const [selectedGovernorate, setSelectedGovernorate] = useState<string | null>(
    null
  );
  const kpis = [
    <KpiCard
      key="kpi-1"
      selectedIcon={'chart-line'}
      label={'الصناعة'}
      value={'1234'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
      date={'2024/ أغسطس'}
    />,
    <KpiCard
      key="kpi-2"
      selectedIcon={'settings'}
      label={'الزراعة'}
      value={'5215'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
      date={'2024/ سبتمبر'}
    />,
    <KpiCard
      key="kpi-4"
      selectedIcon={'building-2'}
      label={'التجارة'}
      value={'3654'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'down'}
      date={'2024/ اكتوبر'}
    />,
    <KpiCard
      key="kpi-5"
      selectedIcon={'box'}
      label={'الاقتصاد'}
      value={'5285'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'down'}
      date={'2024/ نوفمبر'}
    />,
    <KpiCard
      key="kpi-6"
      selectedIcon={'box'}
      label={'البطالة'}
      value={'5252'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
      date={'2024/ ديسمبر'}
    />,
    <KpiCard
      key="kpi-7"
      selectedIcon={'box'}
      label={' الاناث '}
      value={'6365'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'down'}
      date={'2024/ يناير'}
    />,
    <KpiCard
      key="kpi-8"
      selectedIcon={'box'}
      label={'الذكور'}
      value={'5854'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
      date={'2024/ فبراير'}
    />,
    <KpiCard
      key="kpi-8"
      selectedIcon={'box'}
      label={'الذكور'}
      value={'5854'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
      date={'2024/ شباط'}
    />,
    <KpiCard
      key="kpi-8"
      selectedIcon={'box'}
      label={'الذكور'}
      value={'5854'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
      date={'2024/ تموز'}
    />,
  ];
  const subData = [
    ...mainTopics.map((topic) => (
      <MainSectors
        key={topic.id}
        background={topic.banner || ''}
        icon={topic?.icon || 'list'}
        name={topic?.name}
        description={topic?.description || ''}
        id={topic.id}
      />
    )),
  ];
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
      <header className="py-4 px-4 sm:py-5 sm:px-6 bg-gradient-to-r from-brand-blue to-neutral-aqua">
        <div className="max-w-2xl flex flex-col gap-3 mx-auto">
          <h1 className="text-2xl sm:text-3xl font-medium mx-auto text-white mb-2">
            {t('welcome')}
          </h1>
          {/* Search Bar */}
          <SearchInput
            placeholder={t('searchPlaceholder')}
            showButton={true}
            showIcon={true}
            ButtonText={t('search')}
          />
        </div>
      </header>
      <div className="p-4 sm:p-6 mx-2 sm:mx-4 lg:mx-6">
        {/* Main Content - Map and Side Panel */}
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 mx-auto">
          {/* Side Panel - 1/3 width */}
          <div className="flex flex-col gap-3 w-full lg:w-auto mx-auto lg:mx-0">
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
            className="flex-1 lg:flex-[2] min-h-[300px] sm:min-h-[400px] lg:min-h-[500px] relative rounded-lg border border-gray-200 overflow-hidden w-full"
            style={{
              background: 'linear-gradient(270deg, #F8FAFC 0%, #F1F5F9 100%)',
            }}
          >
            <JordanMap
              height="100%"
              width="100%"
              language={language}
              onGovernorateClick={handleGovernorateClick}
            />
          </section>
        </div>
        <div className="flex flex-col gap-2 sm:gap-3 pt-6 sm:pt-8 lg:pt-10">
          <span className="text-xl sm:text-2xl font-medium text-brand-steel">
            {t('mainKpis')}
          </span>
          <div>
            <EmblaCards data={kpis} />
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:gap-3 pt-6 sm:pt-8 lg:pt-10">
          <span className="text-xl sm:text-2xl font-medium text-brand-steel">
            {t('mainSectors')}
          </span>
          <div className="flex gap-2 sm:gap-4">
            <EmblaCards data={subData} />
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:gap-3 pt-6 sm:pt-8 lg:pt-10">
          <span className="text-xl sm:text-2xl font-medium text-brand-steel">
            {t('NationalStatistics')} - {t('kingdom')}
          </span>
          <div>
            <ChartsSection />
          </div>
        </div>
      </div>
    </div>
  );
}
