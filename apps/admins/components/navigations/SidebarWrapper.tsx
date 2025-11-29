'use client';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import SidebarMenu from '@jindc/ui/components/Sidebar';
import type { SidebarMenuItem } from '@jindc/ui/components/Sidebar';
import {
  ChevronLeft,
  ChevronRight,
  FileChartColumnIncreasing,
  House,
  LayoutList,
  ChartNetwork,
} from 'lucide-react';

export default function SidebarWrapper(): React.ReactElement {
  const router = useRouter();
  const { t, i18n } = useTranslation('layout');
  const currentLocale = i18n.language;

  // Define your menu items here - customize for admin app
  const menuItems: SidebarMenuItem[] = [
    {
      id: 'home',
      label: t('home'),
      icon: (
        <House className="w-6 h-6 text-neutral-dark-neutral dark:text-neutral-aqua" />
      ),
      onClick: () => router.push('/'),
      showBorder: true,
    },
    {
      id: 'main-topics',
      label: t('sidebar.topics'),
      icon: (
        <LayoutList className="w-6 h-6 text-neutral-dark-neutral dark:text-neutral-aqua" />
      ),
      onClick: () => router.push('/main-topics'),
      showBorder: true,
    },
    {
      id: 'datasets',
      label: t('sidebar.datasets'),
      icon: (
        <FileChartColumnIncreasing className="w-6 h-6 text-neutral-dark-neutral dark:text-neutral-aqua" />
      ),
      onClick: () => router.push('/datasets'),
      showBorder: true,
    },
    {
      id: 'dashboards',
      label: t('sidebar.dashboards'),
      icon: (
        <ChartNetwork className="w-6 h-6 text-neutral-dark-neutral dark:text-neutral-aqua" />
      ),
      onClick: () => router.push('/dashboards'),
      showBorder: false,
    },
  ];

  return (
    <SidebarMenu
      menuItems={menuItems}
      headerIcon="/sideBarMainIcon.svg"
      headerTitle={t('home')}
      headerSubtitle={t('sidebar.details')}
      currentLocale={currentLocale}
      arrowIconLTR={<ChevronRight className="w-4 h-4 text-white" />}
      arrowIconRTL={<ChevronLeft className="w-4 h-4 text-white" />}
      submenuIconLTR={<ChevronRight className="w-4 h-4 text-black" />}
      submenuIconRTL={<ChevronLeft className="w-4 h-4 text-black" />}
      initialCollapsed={true}
    />
  );
}
