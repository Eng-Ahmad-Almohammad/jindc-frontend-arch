import { governorateData, GovernorateData } from '../lib/data/governorate-data';
import { MapPinned, X, MoveRight } from 'lucide-react';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

interface GovernorateDetailsPanelProps {
  governorate: GovernorateData;
  language: 'en' | 'ar';
  onClose: () => void;
}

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
      className="flex-1 lg:flex-[1] rounded-2xl shadow-lg p-5 s border border-blue-100 animate-fade-in"
      dir="rtl"
      style={{
        background:
          'linear-gradient(180deg, #EFF6FF 0%, #EEF2FF 53.37%, #F5F3FF 100%)',
      }}
    >
      {/* Header with close button */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          {/* Location Icon */}
          <div className="w-12 h-12  flex items-center justify-center">
            <MapPinned className="w-12 h-12 text-blue-800 stroke-1" />
          </div>
          <div>
            <h2 className="text-2xl font-medium text-blue-800">
              {language === 'ar' ? governorate.nameAr : governorate.nameEn}
            </h2>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close panel"
        >
          <X className="w-10 h-10 stroke-2 text-blue-800 " />
        </button>
      </div>
      <div className="flex items-center   mb-6">
        <Image
          src="/people.png"
          alt="Population Clock"
          width={30}
          height={30}
        />
        <h2 className="text-xl px-2 font-light text-blue-800">
          {t('Population Clock')}
        </h2>
      </div>

      {/* Total Population */}
      <div className="  mb-6 text-center ">
        <p className="text-3xl tracking-[0.9em] text-start text-blue-900 mb-2  font-english">
          011,911,620
        </p>
      </div>

      {/* Data Fields */}
      <div className="flex flex-col gap-4">
        <span className="text-md "> بيانات 2024</span>
        {dataFields.map((field, index) => (
          <div
            key={index}
            className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm flex items-center justify-between relative overflow-hidden animate-slide-in hover:shadow-md transition-all"
            style={{ animationDelay: field.delay }}
          >
            <span className="text-blue-500 font-medium text-base">
              {field.label}:
            </span>
            <span className="text-gray-500 font-light  ">{field.value}</span>
            {/* Vertical gradient bar on right edge */}
            <div
              className="absolute right-0 top-0 bottom-0 w-2 rounded-r-lg"
              style={{
                background:
                  'linear-gradient(180deg, #4285F4 0%, #3B82F6 50%, #6366F1 100%)',
              }}
            />
          </div>
        ))}
      </div>

      {/* View Details Link */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <button
          className="w-full cursor-pointer flex items-center justify-center gap-2  hover:text-blue-700 font-medium transition-colors"
          onClick={() => {
            router.push(`/governorate/${governorate.code}`);
            console.log(governorate, governorateData);
          }}
        >
          <MoveRight className="w-5 h-5 " />
          <span>الذهاب للبيانات التفصيلية</span>
        </button>
      </div>
    </div>
  );
}
