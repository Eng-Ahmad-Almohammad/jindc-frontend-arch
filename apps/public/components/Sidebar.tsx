'use client';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sidebar, Menu, MenuItem } from 'react-pro-sidebar';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Tree } from 'react-arborist';

export default function SidebarMenu() {
  const [collapsed, setCollapsed] = useState(true);
  const { t, i18n } = useTranslation('layout');
  const currentLocale = i18n.language;
  const router = useRouter();

  const data = [
    {
      id: 1,
      name: 'المواضيع الرئيسية',
      children: [
        {
          id: 1,
          name: 'التعليم',
          children: [],
        },
        {
          id: 2,
          name: 'الإقتصاد',
          children: [],
        },
        {
          id: 3,
          name: 'الصحه',
          children: [],
        },
        {
          id: 4,
          name: 'الصناعة',
          children: [],
        },
      ],
    },
  ];
  return (
    <>
      {/* Dark overlay when sidebar is expanded */}
      {!collapsed && (
        <div
          className="fixed inset-0 bg-[#0000004d]  z-40 "
          onClick={() => setCollapsed(true)}
        />
      )}

      <div className="flex h-[90%] rounded-md pt-1 absolute z-50">
        <Sidebar
          collapsed={collapsed}
          className="bg-white rounded-md shadow-md overflow-hidden  !w-[60px]"
          width="360px"
          collapsedWidth="60px"
        >
          <Menu>
            <MenuItem
              disabled
              icon={
                <Image
                  src="/Icon.svg"
                  width={35}
                  height={35}
                  alt="Icon"
                  className="bg-blue-950 p-[3px]  rounded-lg"
                />
              }
              className="flex flex-col bg-[#1D4ED826] p-1  rounded-t-md items-center justify-center py-4 mb-8"
            >
              {!collapsed && (
                <div className="flex flex-col items-start w-[90%] justify-center">
                  <h1 className=" px-2 text-[#1C398E]">{t('home')}</h1>
                  <p className="px-2 text-gray-600 font-medium text-sm">
                    {t('sidebar.details')}
                  </p>
                </div>
              )}
            </MenuItem>
            <div className={`flex flex-col gap-2 w-[90%] m-auto`}>
              <div className="border-b border-gray-300 py-2">
                <MenuItem
                  icon={
                    <Image src="/home.svg" width={20} height={20} alt="Home" />
                  }
                  className="px-1 rounded-full hover:rounded-full "
                  onClick={() => router.push('/')}
                >
                  {t('home')}
                </MenuItem>
              </div>
              <div className="border-b border-gray-300 py-2">
                <MenuItem
                  icon={
                    <Image src="/list.svg" width={20} height={20} alt="List" />
                  }
                  className="px-1 rounded-full hover:rounded-full "
                >
                  <div className="flex items-center gap-2">
                    {t('sidebar.topics')}
                    <Image
                      src="/blackLeftArrow.png"
                      width={7}
                      height={12}
                      alt="Arrow"
                    />
                  </div>
                </MenuItem>
              </div>
              <div className="border-b border-gray-300 py-2">
                <MenuItem className="px-1 rounded-full hover:rounded-full ">
                  <div
                    className="flex items-center gap-2"
                    onClick={() => router.push('/main_Topics')}
                  >
                    {t('mainTopics.mainTopics')}
                  </div>
                </MenuItem>
              </div>
            </div>
          </Menu>
        </Sidebar>

        <button
          className={` group  ${currentLocale === 'ar' ? 'rounded-l-2xl' : 'rounded-r-2xl'} bg-gradient-to-t from-[#3B82F6] to-[#1D4ED8]
 text-white w-4  mt-[9rem] h-24 hover:w-5 top-9 hover:shadow-[2px_0px_32px_-2px_black]  transition-all duration-300 ease-in-out `}
          onClick={() => setCollapsed(!collapsed)}
        >
          {currentLocale === 'en' ? (
            <Image
              src="/arrowRight01.png"
              width={100}
              height={100}
              alt="Arrow"
              className={`${collapsed ? '' : 'rotate-180 '} h-8 group-hover:h-10 transition-all duration-300 ease-in-out`}
            />
          ) : (
            <Image
              src="/arrowLeft01.png"
              width={100}
              height={100}
              alt="Arrow"
              className={`${collapsed ? '0' : 'rotate-180'} h-8  group-hover:h-10 transition-all duration-300 ease-in-out`}
            />
          )}
        </button>
      </div>
    </>
  );
}
