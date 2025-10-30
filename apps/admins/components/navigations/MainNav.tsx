'use client';
import { useTranslation } from 'react-i18next';
import { UserCircle } from 'lucide-react';
import Image from 'next/image';
import Accessibility from './Accessibility';
export default function MainNavbar(): React.ReactElement {
  const { t } = useTranslation('layout');

  return (
    <div className="border-b h-[114px] flex flex-col border-gray-200 bg-white duration-300 shadow-lg">
      <Accessibility />
      <div className="min-w-7xl h-full px-4 sm:px-6 lg:px-8">
        <div className="flex h-full items-center justify-between ">
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              <Image
                src="/logos/DOSLogo.png"
                alt="logo"
                width={115}
                height={100}
                priority={true}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 ">
            <div className="flex items-center ">
              <span className="px-2 py-2 rounded-md text-sm font-medium  hover:text-gray-700">
                {t('profile')}
              </span>
              <UserCircle width={16} height={16} className="text-gray-500" />
            </div>
            <div className="flex items-center ">
              <span className="px-2 py-2 rounded-md text-sm font-medium hover:text-gray-700">
                {' '}
                {t('login')}
              </span>
              <Image src="/login.svg" alt="login" width={16} height={16} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
