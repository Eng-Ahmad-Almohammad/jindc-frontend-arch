'use client';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import SidebarMenu from '@jindc/ui/components/Sidebar';
import type { SidebarMenuItem } from '@jindc/ui/components/Sidebar';

export default function SidebarWrapper(): React.ReactElement {
  const router = useRouter();
  const { t, i18n } = useTranslation('layout');
  const currentLocale = i18n.language;

  // Define your menu items here - customize for admin app
  const menuItems: SidebarMenuItem[] = [
    {
      id: 'home',
      label: t('home'),
      icon: '/file.svg',
      onClick: () => router.push('/'),
      showBorder: true,
    },
    {
      id: 'main-topics',
      label: t('sidebar.topics'),
      icon: '/file.svg',
      onClick: () => router.push('/main-topics'),
      showBorder: false,
    },
    {
      id: 'datasets',
      label: t('sidebar.datasets'),
      icon: '/file.svg',
      onClick: () => router.push('/datasets'),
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
      arrowIconLTR="/arrows/arrowRight01.png"
      arrowIconRTL="/arrows/arrowLeft01.png"
      initialCollapsed={true}
    />
  );
}
