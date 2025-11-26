'use client';
import { useTranslation } from 'react-i18next';

export default function AdminDashboard() {
  const { t } = useTranslation('layout');

  return (
    <div className="w-full">
      {/* Dashboard Header Card */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 md:p-8 lg:p-10">
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-brand-steel mb-1 sm:mb-2">
          {t('dashboard.title')}
        </h1>
        <p className="text-xs sm:text-sm md:text-base text-brand-steel/50">
          {t('dashboard.welcome', { name: 'محمد' })}
        </p>
      </div>

      {/* Main Content Area - Ready for future components */}
      <div className="mt-4 sm:mt-6">
        {/* Future dashboard components will go here */}
      </div>
    </div>
  );
}
