'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PopulationClockPanel } from '@/components/PopulationClockPanel';
import { GovernorateDetailsPanel } from '@/components/GovernorateDetailsPanel';
import { governorateData } from '@/lib/data/governorate-data';
import { formatArabicDate } from '@/lib/utils/date-utils';
import { usePopulationClock } from '@/lib/hooks/usePopulationClock';
import '@/styles/animations.css';
import {
  Network,
  Search,
  Settings,
  ShoppingCart,
  Sprout,
  Truck,
} from 'lucide-react';
import SearchInput from '@/components/SearchInput';
import EmblaCards from '@jindc/ui/components/slider';
import KpiCard from '@/components/KpiCard';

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
      icon={<Sprout width={35} height={35} color="black" strokeWidth={2} />}
      label={'المساحة المزروعة بمحاصيل حقلية'}
      value={'100000'}
    />,
    <KpiCard
      key="kpi-2"
      icon={<Sprout width={35} height={35} color="black" strokeWidth={2} />}
      label={'المساحة المزروعة بمحاصيل حقلية'}
      value={'100000'}
    />,
    <KpiCard
      key="kpi-4"
      icon={<Network width={35} height={35} color="black" strokeWidth={2} />}
      label={'المساحة المزروعة بأشجار مثمرة'}
      value={'100000'}
    />,
    <KpiCard
      key="kpi-5"
      icon={
        <ShoppingCart width={35} height={35} color="black" strokeWidth={2} />
      }
      label={'المساحة المزروعة بأشجار مثمرة'}
      value={'100000'}
    />,
    <KpiCard
      key="kpi-6"
      icon={<Truck width={35} height={35} color="black" strokeWidth={2} />}
      label={'2مجموعة  المزروعه'}
      value={'100000'}
    />,
    <KpiCard
      key="kpi-7"
      icon={<Truck width={35} height={35} color="black" strokeWidth={2} />}
      label={'2مجموعة  المزروعه'}
      value={'100000'}
    />,
    <KpiCard
      key="kpi-8"
      icon={<Truck width={35} height={35} color="black" strokeWidth={2} />}
      label={'2مجموعة  المزروعه'}
      value={'100000'}
    />,
    <KpiCard
      key="kpi-9"
      icon={<Truck width={35} height={35} color="black" strokeWidth={2} />}
      label={'2مجموعة  المزروعه'}
      value={'100000'}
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
      <header className=" py-5 w-full px-6 bg-brand-primary">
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
      <div className="w-[100%]  p-6 mx-auto">
        {/* Main Content - Map and Side Panel */}
        <div className="flex flex-col lg:flex-row gap-6  max-w-[1600px] mx-auto">
          {/* Side Panel - 1/3 width */}
          <div className="max-w-7xl flex flex-col gap-3 p mx-auto">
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
          <div className="flex flex-wrap gap-4 w-full">
            <EmblaCards data={kpis} />
          </div>
        </div>
      </div>
    </div>
  );
}
