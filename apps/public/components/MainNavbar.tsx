'use client';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { ChevronDown, Search } from 'lucide-react';
import Image from 'next/image';
import Accessibility from './Accessibility';

export default function MainNavbar(): React.ReactElement {
  const router = useRouter();
  const { t } = useTranslation('layout');

  const navList = {
    home: {
      name: t('home'),
      path: '/',
      icon: null,
    },
    staticalData: {
      name: t('staticalData'),
      path: '/board-data',
      icon: null,
    },
    services: {
      name: t('services'),
      path: '/services',
      icon: null,
    },
    platforms: {
      name: t('platforms'),
      path: '/platforms',
      icon: null,
    },
    maps: {
      name: t('maps'),
      path: '/maps',
      icon: null,
    },
  };

  return (
    <div className=" h-[123px]   flex flex-col  bg-brand-primary-royal-blue duration-300  w-full">
      <Accessibility />
      <div className="w-full h-full px-4 sm:px-6 lg:px-8">
        <div className="flex h-full items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              <Image src="/Final-Logo.svg" alt="logo" width={65} height={100} />
            </div>
            <div className="flex items-center gap-4">
              <div className="flex gap-8">
                {Object.values(navList).map((item) => (
                  <button
                    key={item.path}
                    className="px-3 py-1   text-md font-medium flex items-center justify-center text-neutral-white hover:[box-shadow:0_2px_12px_0_rgba(0,191,255,0.5)] gap-2 rounded-md hover:text-neutral-aqua/70 transition-all duration-400 ease-in-out "
                    onClick={() => router.push(item.path)}
                  >
                    <span className="text-md font-light">{item.name}</span>
                    {/* <span>{item.icon}</span> */}
                  </button>
                ))}
              </div>
              {/* <LanguageChanger /> */}
            </div>
          </div>
          <div className="flex items-center gap-2 ">
            <div className="flex items-center ">
              <span className="px-4 py-2 border-2 border-neutral-aqua rounded-md text-sm font-normal text-neutral-white hover:text-gray-700 hover:[box-shadow:0_0_25px_0_rgba(0,191,255,0.6)]">
                {' '}
                {t('login')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
