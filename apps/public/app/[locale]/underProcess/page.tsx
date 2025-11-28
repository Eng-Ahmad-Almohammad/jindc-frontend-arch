'use client';
import { useTranslation } from 'react-i18next';
import { Wrench } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@jindc/ui/components/button';
export default function UnderProcessPage() {
  const { t } = useTranslation('layout');
  return (
    <div className="flex flex-col items-center justify-center w-full h-screen gap-6 bg-main-background dark:bg-main-background transition-colors duration-300">
      <div className="p-4 rounded-full bg-neutral-icon-bg10 dark:bg-background dark:border dark:border-border-primary">
        <Wrench className="w-10 h-10 text-neutral-aqua dark:text-neutral-aqua" />
      </div>
      <h1 className="text-2xl font-medium text-brand-steel-blue dark:text-neutral-white">
        {t('underProcess')}
      </h1>
      <p className="text-sm text-gray-500 dark:text-neutral-white/70">
        {t('soon')}
      </p>
      <Button
        variant="outline"
        className="mt-4 bg-brand-blue text-white hover:bg-brand-blue/70 hover:text-white dark:bg-brand-blue dark:text-white dark:hover:bg-brand-blue/70 dark:hover:text-white"
      >
        <Link href="/">{t('backHome')}</Link>
      </Button>
    </div>
  );
}
