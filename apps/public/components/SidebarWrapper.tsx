'use client';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import SidebarMenu from '@jindc/ui/components/Sidebar';
import type { SidebarMenuItem } from '@jindc/ui/components/Sidebar';

export default function SidebarWrapper(): React.ReactElement {
  const router = useRouter();
  const { t, i18n } = useTranslation('layout');
  const currentLocale = i18n.language;

  const menuItems: SidebarMenuItem[] = [
    {
      id: 'home',
      label: t('home'),
      icon: '/home.svg',
      onClick: () => router.push('/'),
      showBorder: true,
    },
    {
      id: 'topics',
      label: t('sidebar.topics'),
      icon: '/list.svg',
      hasSubmenu: true,
      submenuIcon: '/arrowRight01.png',
      showBorder: true,
    },
    {
      id: 'topicss',
      label: t('sidebar.topics'),
      icon: '/list.svg',
      hasSubmenu: true,
      submenuIcon: '/arrowRight01.png',
      showBorder: true,
      onClick: () => router.push('/topics'),
    },
  ];

  return (
    <SidebarMenu
      menuItems={menuItems}
      headerIcon="/Icon.svg"
      headerTitle={t('home')}
      headerSubtitle={t('sidebar.details')}
      currentLocale={currentLocale}
      arrowIconLTR="/arrowRight01.png"
      arrowIconRTL="/arrowLeft01.png"
      initialCollapsed={true}
    />
  );
}
