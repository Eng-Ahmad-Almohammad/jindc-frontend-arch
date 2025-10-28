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
  const { i18n } = useTranslation();
  const language = i18n.language as 'en' | 'ar';
  const [selectedGovernorate, setSelectedGovernorate] = useState<string | null>(
    null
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
    <div
      className="min-h-screen"
      style={{
        background: 'linear-gradient(270deg, #F8FAFC 0%, #F1F5F9 100%)',
      }}
    >
      {/* Header Section */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 py-8 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h1
            className="text-3xl md:text-4xl font-bold text-white mb-2"
            dir="rtl"
          >
            مرحبا بكم في مركز البيانات الوطني التفاعلي
          </h1>
          <p className="text-lg text-blue-100" dir="rtl">
            اكتشف أحدث البيانات والإحصائيات الرسمية للمملكة الأردنية الهاشمية
          </p>
        </div>
      </header>

      {/* Search Bar */}
      <section className="bg-white shadow-sm py-6 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="يمكنك البحث بكتابة كلمة ذكور، اناث، احصاءات... الخ"
              className="w-full px-6 py-4 pr-12 text-right border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
              dir="rtl"
              aria-label="Search"
            />
            <svg
              className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* Main Content - Map and Side Panel */}
      <main className="flex flex-col lg:flex-row gap-6 p-6 max-w-[1600px] mx-auto">
        {/* Side Panel - 1/3 width */}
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
        {/* Map Section - 2/3 width */}
        <section
          className="flex-1 lg:flex-[2] relative rounded-lg overflow-hidden"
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
      </main>
    </div>
  );
}
