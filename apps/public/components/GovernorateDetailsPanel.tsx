import { GovernorateData } from '../lib/data/governorate-data';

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
      className="flex-1 lg:flex-[1] rounded-lg shadow-lg p-6 bg-white animate-fade-in"
      dir="rtl"
    >
      {/* Header with close button */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          {/* Location Icon */}
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <svg
              className="w-6 h-6 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {language === 'ar' ? governorate.nameAr : governorate.nameEn}
            </h2>
            <span className="inline-block mt-1 px-3 py-1 bg-blue-100 text-blue-600 text-sm font-semibold rounded-full">
              2024
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close panel"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      {/* Data Fields */}
      <div className="space-y-4">
        {dataFields.map((field, index) => (
          <div
            key={index}
            className="bg-gray-50 rounded-lg p-4 flex items-center justify-between animate-slide-in hover:bg-gray-100 transition-colors"
            style={{ animationDelay: field.delay }}
          >
            <span className="text-blue-600 font-semibold">{field.label}</span>
            <span className="text-gray-900 font-bold text-lg">
              {field.value}
            </span>
          </div>
        ))}
      </div>

      {/* View Details Link */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <button className="w-full flex items-center justify-center gap-2 text-blue-600 hover:text-blue-700 font-semibold transition-colors">
          <span>الذهاب للبيانات التفصيلية</span>
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
