'use client';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import {

  Search,
} from 'lucide-react';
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
    BoardData: {
      name: t('BoardData'),
      path: '/board-data',
      icon: (
        <Image
          src="/arrowRight01.png"
          alt="board-data"
          width={16}
          height={16}
        />
      ),
    },
    services: {
      name: t('services'),
      path: '/services',
      icon: (
        <Image src="/arrowRight01.png" alt="services" width={16} height={16} />
      ),
    },
    topics: {
      name: t('sidebar.topics'),
      path: '/topics',
      icon: null,
    },
  };

  return (
    <div className="border-b h-[114px] flex flex-col border-gray-200 bg-white duration-300 shadow-lg">
      <Accessibility />
      <div className="min-w-7xl h-full px-4 sm:px-6 lg:px-8">
        <div className="flex h-full items-center justify-between ">
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              <Image src="/DOSLogo.png" alt="logo" width={115} height={100} />
            </div>
            <div className="flex items-center gap-4">
              <div className="flex gap-3">
                {Object.values(navList).map((item) => (
                  <button
                    key={item.path}
                    className="px-3 py-1  text-sm font-medium flex items-center gap-2 hover:text-gray-700 hover:border-b-1 hover:border-gray-400"
                    onClick={() => router.push(item.path)}
                  >
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="rotate-90">{item.icon}</span>
                  </button>
                ))}
              </div>
              {/* <LanguageChanger /> */}
            </div>
          </div>
          <div className="flex items-center gap-2 ">
            <div className="flex items-center ">
              <span className="px-2 py-2 rounded-md text-sm font-medium  hover:text-gray-700">
                {t('search')}
              </span>
              <Search width={16} height={16} />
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
