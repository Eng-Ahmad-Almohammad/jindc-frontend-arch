'use client';
import { useTranslation } from 'react-i18next';
import { Wrench } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@jindc/ui/components/button';
export default function UnderProcessPage() {
  const { t } = useTranslation('layout');
  return (
    <div className="flex flex-col items-center justify-center w-full h-screen gap-6">
      <div className="p-4 rounded-full bg-neutral-icon-bg10 ">
        <Wrench className="w-10 h-10  text-neutral-aqua" />
      </div>
      <h1 className="text-2xl font-medium">{t('underProcess')}</h1>
      <p className="text-sm text-gray-500">{t('soon')}</p>
      <Button
        variant="outline"
        className="mt-4 bg-brand-blue text-white hover:bg-brand-blue/70 hover:text-white"
      >
        <Link href="/">{t('backHome')}</Link>
      </Button>
    </div>
  );
}
