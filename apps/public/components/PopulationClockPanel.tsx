import { useTranslation } from 'react-i18next';
import Image from 'next/image';
import Donut3DChart from './Donuts3D';
import TrendChart from './LineChart';
import { Users } from 'lucide-react';
interface PopulationClockPanelProps {
  totalPopulation: number;
  malePopulation: number;
  femalePopulation: number;
  malePercentage: number;
  femalePercentage: number;
  currentYear: number;
  currentMonth: string;
  currentDay: string;
  currentDate: number;
}

export function PopulationClockPanel({
  // totalPopulation,
  malePopulation,
  femalePopulation,
  malePercentage,
  femalePercentage,
  // currentYear,
  // currentMonth,
  // currentDay,
  // currentDate,
}: PopulationClockPanelProps) {
  const { t } = useTranslation('homepage');

  const male = String(malePopulation).padStart(11, '0');
  const female = String(femalePopulation).padStart(11, '0');
  const totalPopulation = '011,911,620';
  const data = [
    {
      name: 'Female',
      y: femalePercentage,
      z: 100,
      color: '#93c5fd',
      value: female,
    },
    { name: 'Male', y: malePercentage, z: 80, color: '#1e40af', value: male },
  ];
  return (
    <div
      className="flex-1 lg:flex-[1] border border-blue-100 rounded-lg shadow-lg animate-fade-in p-6"
      style={{
        background:
          'linear-gradient(180deg, #EFF6FF 0%, #EEF2FF 53.37%, #F5F3FF 100%)',
      }}
      dir="rtl"
    >
      {/* Header */}
      <div className="flex items-center p-6 gap-3  mb-6">
        <Users
          width={60}
          height={60}
          className=" p-3 border-1 border-blue-900 bg-blue-900/10 rounded-xl text-blue-900"
        />
        <h2 className="text-lg px-2   text-blue-900">{t('PopulationClock')}</h2>
      </div>

      {/* Total Population */}
      <div className="mb-6 text-center">
        <div className="flex items-center justify-center border-b-3 border-blue-900 pb-7 gap-1 flex-wrap">
          {totalPopulation.split('').map((char, index) => {
            if (char === ',') {
              return (
                <span
                  key={index}
                  className="text-white text-4xl font-bold font-english"
                >
                  {char}
                </span>
              );
            }
            return (
              <div
                key={index}
                className="bg-blue-900/10 rounded-xl px-2 py-2  shadow-md flex items-center justify-center min-w-[50px] h-[70px]"
                style={{
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                }}
              >
                <span className="text-white text-4xl font-bold font-english">
                  {char}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="text-lg font-light text-brand-steel mx-6">
        {t('populationGrowth')}
      </div>
      {/* Donut Chart */}
      <div className="relative h-[250px] ">
        <div className="w-[95%] mx-auto pt-10 ">
          <TrendChart />

          {/* Center text */}
          {/* <div className="absolute inset-0 flex items-center justify-center ">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-900 font-english">
                {currentYear}
              </div>
            </div>
          </div> */}
        </div>
      </div>

      {/* Date Controls */}
      {/* <div className="flex items-center justify-center gap-25 mb-6 px-4"> */}
      {/* Year Control */}
      {/* <div className="flex flex-col items-center gap-2">
          <button
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Previous year"
          >
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 15l7-7 7 7"
              />
            </svg>
          </button>
          <span className="font-semibold font-english text-gray-700 text-base">
            {currentYear}
          </span>
          <button
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Next year"
          >
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div> */}

      {/* Month Control */}
      {/* <div className="flex flex-col items-center gap-2">
          <button
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Previous month"
          >
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 15l7-7 7 7"
              />
            </svg>
          </button>
          <span className="font-semibold  text-gray-700 text-base">
            {currentMonth}
          </span>
          <button
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Next month"
          >
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div> */}

      {/* Day Control */}
      {/* <div className="flex flex-col items-center gap-2">
          <button
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Previous day"
          >
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 15l7-7 7 7"
              />
            </svg>
          </button>
          <span className="font-semibold font-english text-gray-700 text-base">
            {currentDay} {currentDate}
          </span>
          <button
            className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors"
            aria-label="Next day"
          >
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div> */}
      {/* </div> */}

      {/* Auto-update notice */}
      {/* <div className="text-center text-xs text-gray-600  rounded-lg p-3 ">
        تحديث تلقائي كل ثانية بناءً على معدل النمو السكاني
      </div> */}
    </div>
  );
}
