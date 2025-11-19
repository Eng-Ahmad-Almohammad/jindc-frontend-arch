import { governorateData, GovernorateData } from '../lib/data/governorate-data';
import { MapPinned, X, MoveRight, Users } from 'lucide-react';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

interface GovernorateDetailsPanelProps {
  governorate: GovernorateData;
  language: 'en' | 'ar';

  onClose: () => void;
}
const totalPopulation = '011,911,620';

export function GovernorateDetailsPanel({
  governorate,
  language,
  onClose,
}: GovernorateDetailsPanelProps) {
  const { t } = useTranslation('homepage');
  const router = useRouter();
  const dataFields = [
    {
      label: 'المساحة الإجمالية',
      value: `${governorate.area.toLocaleString()} كم²`,
      delay: '0.1s',
    },
    {
      label: 'الكثافة السكانية',
      value: `${governorate.density} نسمة/كم²`,
      delay: '0.15s',
    },
    {
      label: 'المواليد',
      value: `${governorate.births}%`,
      delay: '0.2s',
    },
    {
      label: 'معدل الوفيات',
      value: `${governorate.deaths}%`,
      delay: '0.25s',
    },
    {
      label: 'نسبة الذكور',
      value: `${governorate.males}%`,
      delay: '0.3s',
    },
    {
      label: 'نسبة الإناث',
      value: `${governorate.females}%`,
      delay: '0.35s',
    },
  ];

  return (
    <div
      className="flex-1 lg:flex-[1]  border-2 border-neutral-aqua20  rounded-lg shadow-lg bg-neutral-white/50 p-5  animate-fade-in"
      dir="rtl"
      // style={{
      //   background:
      //     'linear-gradient(180deg, #EFF6FF 0%, #EEF2FF 53.37%, #F5F3FF 100%)',
      // }}
    >
      {/* Header with close button */}
      <div className="flex items-center justify-between  mb-6">
        <div className="flex items-center gap-3">
          {/* Location Icon */}

          <MapPinned
            width={60}
            height={60}
            className=" p-3 border-1 border-neutral-aqua bg-neutral-icon-bg10 stroke-1 rounded-xl text-neutral-aqua"
          />
          <div>
            <h2 className="text-lg font-medium text-brand-steel-blue">
              {language === 'ar' ? governorate.nameAr : governorate.nameEn}
            </h2>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close panel"
        >
          <X className="w-10 h-10 stroke-1 text-blue-800 " />
        </button>
      </div>
      <div className="flex items-center   mb-6">
        <Users width={45} height={45} className=" p-3  text-neutral-aqua" />
        <h2 className="text-xl px-2 font-light text-neutral-aqua">
          {t('PopulationClock')}
        </h2>
      </div>

      {/* Total Population */}
      <div className="flex items-center justify-center border-b-3 border-neutral-aqua pb-7 gap-1 flex-wrap">
        {totalPopulation.split('').map((char, index) => {
          if (char === ',') {
            return (
              <span
                key={index}
                className="text-neutral-aqua text-4xl font-bold "
              >
                {char}
              </span>
            );
          }
          return (
            <div
              key={index}
              className="bg-neutral-aqua rounded-xl px-2 py-2  shadow-md flex items-center justify-center min-w-[50px] h-[70px]"
              style={{
                boxShadow: '0 0 20px 0 rgba(0, 191, 255, 0.4)',
              }}
            >
              <span className="text-white text-4xl font-bold ">{char}</span>
            </div>
          );
        })}
      </div>

      {/* Data Fields */}
      <div className="flex flex-col gap-4 pt-6">
        <span className="text-md  text-brand-steel-blue "> بيانات 2024</span>
        {dataFields.map((field, index) => (
          <div
            key={index}
            className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm flex items-center justify-between relative overflow-hidden animate-slide-in hover:shadow-md transition-all"
            style={{ animationDelay: field.delay }}
          >
            <span className="text-neutral-aqua font-medium text-base">
              {field.label}:
            </span>
            <span className="text-neutral-dark-neutral font-light  ">
              {field.value}
            </span>
            {/* Vertical gradient bar on right edge */}
            <div className="absolute right-0 top-0 bottom-0 w-2 rounded-r-lg bg-gradient-to-r from-brand-blue to-neutral-aqua" />
          </div>
        ))}
      </div>

      {/* View Details Link */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <button
          className="w-full cursor-pointer flex items-center justify-center gap-2  hover:text-neutral-aqua font-medium transition-colors"
          onClick={() => {
            router.push(`/governorate/${governorate.code}`);
            console.log(governorate, governorateData);
          }}
        >
          <MoveRight className="w-5 h-5 " />
          <span>{t('Details')}</span>
        </button>
      </div>
    </div>
  );
}
