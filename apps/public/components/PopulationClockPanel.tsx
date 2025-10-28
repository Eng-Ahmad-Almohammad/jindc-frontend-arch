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
  totalPopulation,
  malePopulation,
  femalePopulation,
  malePercentage,
  femalePercentage,
  currentYear,
  currentMonth,
  currentDay,
  currentDate,
}: PopulationClockPanelProps) {
  return (
    <div
      className="flex-1 lg:flex-[1] rounded-lg shadow-lg p-6 animate-fade-in"
      style={{
        background:
          'linear-gradient(180deg, #EFF6FF 0%, #EEF2FF 53.37%, #F5F3FF 100%)',
      }}
      dir="rtl"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <svg
          className="w-8 h-8 text-blue-600"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
        </svg>
        <h2 className="text-2xl font-bold text-blue-900">الساعة السكانية</h2>
      </div>

      {/* Total Population */}
      <div className="bg-white rounded-lg p-4 mb-6 text-center shadow-sm">
        <div className="text-sm text-gray-600 mb-2">إجمالي عدد السكان</div>
        <div className="text-3xl font-bold text-blue-900">
          {String(Math.floor(totalPopulation)).padStart(11, '0')}
        </div>
      </div>

      {/* Donut Chart */}
      <div className="relative mb-6">
        <div className="w-64 h-64 mx-auto relative">
          <svg
            className="w-full h-full transform -rotate-90"
            viewBox="0 0 100 100"
          >
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="10"
            />
            {/* Male segment */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#1e40af"
              strokeWidth="10"
              strokeDasharray={`${malePercentage * 2.513} 251.3`}
              strokeLinecap="round"
            />
            {/* Female segment */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#93c5fd"
              strokeWidth="10"
              strokeDasharray={`${femalePercentage * 2.513} 251.3`}
              strokeDashoffset={-malePercentage * 2.513}
              strokeLinecap="round"
            />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-900">
                {currentYear}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gender Statistics */}
      <div className="space-y-4 mb-6">
        {/* Males */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-800"></div>
                <span className="font-semibold text-gray-700">ذكور</span>
              </div>
              <div className="text-2xl font-bold text-blue-900 mt-1">
                {String(malePopulation).padStart(11, '0')}
              </div>
            </div>
            <div className="text-xl font-bold text-blue-600">
              {malePercentage}%
            </div>
          </div>
        </div>

        {/* Females */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-300"></div>
                <span className="font-semibold text-gray-700">إناث</span>
              </div>
              <div className="text-2xl font-bold text-blue-900 mt-1">
                {String(femalePopulation).padStart(11, '0')}
              </div>
            </div>
            <div className="text-xl font-bold text-blue-400">
              {femalePercentage}%
            </div>
          </div>
        </div>
      </div>

      {/* Date Controls */}
      <div className="space-y-3 mb-6">
        {/* Year Control */}
        <div className="bg-white rounded-lg p-3 flex items-center justify-between shadow-sm">
          <button
            className="text-gray-400 hover:text-gray-600"
            aria-label="Previous year"
          >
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
                d="M5 15l7-7 7 7"
              />
            </svg>
          </button>
          <span className="font-semibold text-gray-700">{currentYear}</span>
          <button
            className="text-gray-400 hover:text-gray-600"
            aria-label="Next year"
          >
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
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {/* Month Control */}
        <div className="bg-white rounded-lg p-3 flex items-center justify-between shadow-sm">
          <button
            className="text-gray-400 hover:text-gray-600"
            aria-label="Previous month"
          >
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
                d="M5 15l7-7 7 7"
              />
            </svg>
          </button>
          <span className="font-semibold text-gray-700">{currentMonth}</span>
          <button
            className="text-gray-400 hover:text-gray-600"
            aria-label="Next month"
          >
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
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {/* Day Control */}
        <div className="bg-white rounded-lg p-3 flex items-center justify-between shadow-sm">
          <button
            className="text-gray-400 hover:text-gray-600"
            aria-label="Previous day"
          >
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
                d="M5 15l7-7 7 7"
              />
            </svg>
          </button>
          <span className="font-semibold text-gray-700">
            {currentDay} {currentDate}
          </span>
          <button
            className="text-gray-400 hover:text-gray-600"
            aria-label="Next day"
          >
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
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Auto-update notice */}
      <div className="text-center text-xs text-gray-600 bg-white rounded-lg p-3 shadow-sm">
        تحديث تلقائي كل ثانية بناءً على معدل النمو السكاني
      </div>
    </div>
  );
}
