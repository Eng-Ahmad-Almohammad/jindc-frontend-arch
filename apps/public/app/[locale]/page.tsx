'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import MainSectors from '@/components/mainSectors';
import { PopulationClockPanel } from '@/components/PopulationClockPanel';
import { GovernorateDetailsPanel } from '@/components/GovernorateDetailsPanel';
import { governorateData } from '@/lib/data/governorate-data';
import { formatArabicDate } from '@/lib/utils/date-utils';
import { usePopulationClock } from '@/lib/hooks/usePopulationClock';
import '@/styles/animations.css';

import SearchInput from '@/components/SearchInput';
import EmblaCards from '@jindc/ui/components/slider';
import KpiCard from '@/components/KpiCard';
import ChartsSection from '@/components/chartsSection';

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
    />,
    <KpiCard
      key="kpi-2"
      selectedIcon={'settings'}
      label={'الزراعة'}
      value={'5215'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
    />,
    <KpiCard
      key="kpi-4"
      selectedIcon={'building-2'}
      label={'التجارة'}
      value={'3654'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'down'}
    />,
    <KpiCard
      key="kpi-5"
      selectedIcon={'box'}
      label={'الاقتصاد'}
      value={'5285'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'down'}
    />,
    <KpiCard
      key="kpi-6"
      selectedIcon={'box'}
      label={'البطالة'}
      value={'5252'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
    />,
    <KpiCard
      key="kpi-7"
      selectedIcon={'box'}
      label={' الاناث '}
      value={'6365'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'down'}
    />,
    <KpiCard
      key="kpi-8"
      selectedIcon={'box'}
      label={'الذكور'}
      value={'5854'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
    />,
    <KpiCard
      key="kpi-8"
      selectedIcon={'box'}
      label={'الذكور'}
      value={'5854'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
    />,
    <KpiCard
      key="kpi-8"
      selectedIcon={'box'}
      label={'الذكور'}
      value={'5854'}
      description={'القيمة السابقة 10.9M السنه 2024'}
      trend={'up'}
    />,
  ];
  const subData = [
    <MainSectors
      key="main-sector-1"
      background="https://backend.royanews.tv/storage/images/tags/66bce13e5bbc31723654462.jpg"
      icon={'cloud'}
      name="الطقس"
      description="بيانات ودراسات حول المناخ والظروف الجوية في المملكة"
      id={1}
    />,
    <MainSectors
      key="main-sector-2"
      background="https://cdn.alweb.com/thumbs/planting/article/fit710x532/%D9%83%D9%84-%D9%85%D8%A7-%D8%B9%D9%84%D9%8A%D9%83-%D9%85%D8%B9%D8%B1%D9%81%D8%AA%D9%87-%D8%B9%D9%86-%D8%A7%D9%84%D8%B2%D8%B1%D8%A7%D8%B9%D8%A9-%D9%81%D9%8A-%D8%A7%D9%84%D9%85%D9%86%D8%B2%D9%84-%D9%84%D9%84%D9%85%D8%A8%D8%AA%D8%AF%D8%A6%D9%8A%D9%86.jpg"
      icon={'sprout'}
      name="الزراعه"
      description="بيانات ودراسات حول الزراعة والمحاصيل الغذائية في المملكة"
      id={2}
    />,
    <MainSectors
      key="main-sector-3"
      background="https://thegulfconsultant.com/wp-content/uploads/2023/11/industry-1827884_1280.jpg"
      icon={'network'}
      name="الصناعه"
      description="بيانات ودراسات حول الصناعة والإنتاج في المملكة"
      id={3}
    />,
    <MainSectors
      key="main-sector-4"
      background="https://vid.alarabiya.net/images/2024/12/29/475d758a-dd54-4706-bf21-8d17eacd8007/475d758a-dd54-4706-bf21-8d17eacd8007_16x9_1200x676.jpg?width=555&format=jpg"
      icon={'shopping-cart'}
      name="الاقتصاد"
      description="بيانات ودراسات حول الاقتصاد والمالية في المملكة"
      id={4}
    />,
    <MainSectors
      key="main-sector-5"
      background="sky.jpg"
      icon={'truck'}
      name="النقل"
      description="بيانات ودراسات حول النقل والمواصلات في المملكة"
      id={5}
    />,

    <MainSectors
      key="main-sector-5"
      background="sky.jpg"
      icon={'truck'}
      name="النقل"
      description="بيانات ودراسات حول النقل والمواصلات في المملكة"
      id={5}
    />,
    <MainSectors
      key="main-sector-5"
      background="sky.jpg"
      icon={'truck'}
      name="النقل"
      description="بيانات ودراسات حول النقل والمواصلات في المملكة"
      id={5}
    />,
    <MainSectors
      key="main-sector-5"
      background="sky.jpg"
      icon={'truck'}
      name="النقل"
      description="بيانات ودراسات حول النقل والمواصلات في المملكة"
      id={5}
    />,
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
    <div className="min-h-screen ">
      {/* Header Section */}
      <header className=" py-5 px-6 bg-gradient-to-r from-brand-blue to-neutral-aqua ">
        <div className="max-w-2xl flex flex-col gap-3  mx-auto">
          <h1 className="text-3xl md:text-3xl font-medium mx-auto text-white mb-2">
            {t('welcome')}
          </h1>
          {/* Search Bar */}
          <SearchInput
            placeholder={t('searchPlaceholder')}
            showButton={true}
            showIcon={true}
            ButtonText={t('search')}
          />
          {/* <div className="relative">
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              className="w-full px-6 py-4 h-[56px]  text-right border-2 border-gray-200 rounded-full focus:outline-none focus:border-blue-500 transparent-color"
              dir="rtl"
              aria-label="Search"
            />
            <Search
              className={`absolute ${language === 'ar' ? 'left-4' : 'right-4'} top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-900`}
            />
          </div> */}
          {/* <p className="text-lg text-brand-steel" dir="rtl">
            {t('description')}
          </p> */}
        </div>
      </header>
      <div className=" p-6 mx-6">
        {/* Main Content - Map and Side Panel */}
        <div className="flex flex-col lg:flex-row gap-6  mx-auto">
          {/* Side Panel - 1/3 width */}
          <div className=" flex flex-col gap-3 p mx-auto">
            {/* <div className="max-w-7xl flex flex-col gap-2 mx-auto">
            <p className="text-lg text-brand-steel" dir="rtl">
              {t('description')}
            </p>
          </div> */}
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
              governorateData[selectedGovernorate] && (
                <GovernorateDetailsPanel
                  governorate={governorateData[selectedGovernorate]}
                  language={language}
                  onClose={handleClosePanel}
                />
              )
            )}
          </div>
          {/* Map Section - 2/3 width */}
          <section
            className="flex-1 lg:flex-[2] relative rounded-lg border border-gray-200 overflow-hidden"
            style={{
              background: 'linear-gradient(270deg, #F8FAFC 0%, #F1F5F9 100%)',
            }}
          >
            <JordanMap
              height="700px"
              width="100%"
              language={language}
              onGovernorateClick={handleGovernorateClick}
            />
          </section>
        </div>
        <div className="flex flex-col gap-2 pt-10">
          <span className="text-2xl font-medium text-brand-steel">
            {t('mainKpis')}
          </span>
          <div className="flex gap-4 ">
            <EmblaCards data={kpis} />
          </div>
        </div>
        <div className="flex flex-col gap-2 pt-10 ">
          <span className="text-2xl font-medium text-brand-steel">
            {t('mainSectors')}
          </span>
          <div className="flex gap-4 ">
            <EmblaCards data={subData} />
          </div>
        </div>
        <div className="flex flex-col gap-2 pt-10 ">
          <span className="text-2xl font-medium text-brand-steel">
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
