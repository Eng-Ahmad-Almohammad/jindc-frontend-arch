'use client';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Accessibility from './Accessibility';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@jindc/ui/components/navigation-menu';
export default function MainNavbar(): React.ReactElement {
  const router = useRouter();
  const { t, i18n } = useTranslation('layout');
  const currentLocale = i18n.language;

  const navList = {
    home: {
      name: t('home'),
      path: '/',
      icon: null,
      children: null,
    },
    staticalData: {
      name: t('staticalData'),
      path: '/topics',
      icon: null,
      children: null,
    },
    services: {
      name: t('services'),
      path: '/services',
      icon: null,
      children: [
        {
          name: 'طلب بيانات احصائية',
          path: '/underProcess',
        },
        {
          name: '  تحويل حساب الى باحث',
          path: '/underProcess',
        },
      ],
    },
    platforms: {
      name: t('platforms'),
      path: '/underProcess',
      icon: null,
      children: null,
    },
  };

  return (
    <div className="h-[123px] flex flex-col bg-brand-primary-royal-blue dark:bg-background dark:border-b-2 dark:border-border-primary30 transition-colors duration-300 w-full">
      <Accessibility />
      <div className="w-full h-full px-4  sm:px-6 lg:px-8">
        <div className="flex h-full items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              <Image src="/Final-Logo.svg" alt="logo" width={65} height={100} />
            </div>
            <div className="flex items-center gap-4">
              {/* <div className="flex gap-8">
                {Object.values(navList).map((item) => (
                  <button
                    key={item.path}
                    className="px-3 py-1   text-md font-medium flex items-center justify-center text-neutral-white hover:[box-shadow:0_2px_12px_0_rgba(0,191,255,0.5)] gap-2 rounded-md hover:text-neutral-aqua/70 transition-all duration-400 ease-in-out "
                    onClick={() => router.push(item.path)}
                  >
                    <span className="text-md font-light">{item.name}</span>
                  </button>
                ))}
              </div> */}
              <NavigationMenu>
                <NavigationMenuList
                  className={`flex   flex-wrap ${currentLocale === 'ar' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {Object.values(navList).map((item) => (
                    <NavigationMenuItem
                      key={item.path}
                      // className="text-md font-medium flex !bg-transparent text-neutral-white hover:[box-shadow:0_2px_12px_0_rgba(0,191,255,0.5)] gap-2 rounded-md hover:text-neutral-aqua/70 transition-all duration-400 ease-in-out"
                    >
                      {item.children && item.children.length > 0 ? (
                        <>
                          <NavigationMenuTrigger className="text-md font-medium flex !bg-transparent text-neutral-white hover:[box-shadow:0_2px_12px_0_rgba(0,191,255,0.5)] gap-2 rounded-md hover:text-neutral-aqua/70 transition-all duration-400 ease-in-out">
                            {item.name}
                          </NavigationMenuTrigger>
                          <NavigationMenuContent>
                            <ul className="flex justify-between  gap-2 md:w-[400px] lg:w-[500px] ">
                              {item.children.map((child) => (
                                <NavigationMenuLink
                                  className="text-end w-full focus:text-neutral-aqua/70"
                                  href={child.path}
                                  onClick={(
                                    e: React.MouseEvent<HTMLAnchorElement>
                                  ) => {
                                    e.preventDefault();
                                    router.push(child.path);
                                  }}
                                  key={child.name}
                                >
                                  {child.name}
                                </NavigationMenuLink>
                              ))}
                            </ul>
                          </NavigationMenuContent>
                        </>
                      ) : (
                        <NavigationMenuLink
                          href={item.path}
                          className="text-md font-medium flex justify-items-start` !bg-transparent text-neutral-white hover:[box-shadow:0_2px_12px_0_rgba(0,191,255,0.5)] gap-2 rounded-md hover:!text-neutral-aqua/70 transition-all duration-400 ease-in-out"
                          onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
                            e.preventDefault();
                            router.push(item.path);
                          }}
                        >
                          {item.name}
                        </NavigationMenuLink>
                      )}
                    </NavigationMenuItem>
                  ))}
                </NavigationMenuList>
              </NavigationMenu>

              {/* <LanguageChanger /> */}
            </div>
          </div>
          <div className="flex items-center gap-2 ">
            <div className="flex items-center ">
              <span className="px-4 py-2 border-2 dark:text-neutral-aqua dark:bg-neutral-icon-bg10 border-neutral-aqua rounded-md text-sm font-normal text-neutral-white  hover:[box-shadow:0_0_25px_0_rgba(0,191,255,0.6)]">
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
