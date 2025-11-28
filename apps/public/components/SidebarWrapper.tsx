'use client';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import SidebarMenu from '@jindc/ui/components/Sidebar';
import type {
  SidebarMenuItem,
  SidebarSubmenuItem,
  SidebarSection,
} from '@jindc/ui/components/Sidebar';
import { ChevronLeft, ChevronRight, House, LayoutList } from 'lucide-react';
import { useContentTree } from '../lib/hooks/useContentTree';
import type { Topic } from '../lib/types/content';
import { useTheme } from 'next-themes';
export default function SidebarWrapper(): React.ReactElement {
  const router = useRouter();
  const { t, i18n } = useTranslation('layout');
  const currentLocale = i18n.language;
  const { data: topics, isLoading } = useContentTree();
  const { theme } = useTheme();
  // Transform topics data into sidebar menu items
  const menuItems: SidebarMenuItem[] = useMemo(() => {
    const submenuItems: SidebarSubmenuItem[] = (topics || []).map(
      (topic: Topic) => {
        const topicName =
          currentLocale === 'ar' ? topic.name_ar : topic.name_en;
        const hasSections = topic.sections && topic.sections.length > 0;

        // Transform sections into sidebar sections
        const sections: SidebarSection[] | undefined = hasSections
          ? topic.sections.map((section) => {
              const sectionName =
                currentLocale === 'ar' ? section.name_ar : section.name_en;
              return {
                id: section.id,
                name: sectionName,
                onClick: () => router.push(`/topics/${topic.id}/${section.id}`),
                onShowMore: () => router.push(`/topics/${topic.id}`),
              };
            })
          : undefined;

        // Get icon from topic_metadata, fallback to 'list' if not available
        const icon = topic.metadata?.icon || 'list';
        const submenuItem: SidebarSubmenuItem = {
          id: topic.id,
          name: topicName,
          icon,
          onClick: () => router.push(`/topics/${topic.id}`),
          ...(sections && sections.length > 0 && { sections }),
        };

        return submenuItem;
      }
    );
    const items: SidebarMenuItem[] = [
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
        id: 'topics',
        label: t('sidebar.topics'),
        icon: (
          <LayoutList className="w-6 h-6 text-neutral-dark-neutral dark:text-neutral-aqua" />
        ),
        hasSubmenu: true,
        showBorder: true,
        submenuItems,
        onClick: () => router.push('/topics'),
      },
    ];
    // Transform topics into submenu items

    // Add topics menu item if we have topics
    // if (submenuItems.length > 0) {
    //   items.push({
    //     id: 'topics',
    //     label: t('sidebar.topics'),
    //     icon: '/list.svg',
    //     hasSubmenu: true,
    //     showBorder: true,
    //     submenuItems,
    //     onClick: () => router.push('/topics'),
    //   });
    // }

    return items;
  }, [topics, currentLocale, t, router]);

  // Show loading state or render sidebar

  return (
    <SidebarMenu
      menuItems={menuItems}
      headerIcon="/Icon.svg"
      headerTitle={t('home')}
      headerSubtitle={t('sidebar.details')}
      currentLocale={currentLocale}
      arrowIconLTR={
        <ChevronRight
          className={`w-4 h-4 ${theme === 'dark' ? 'text-neutral-dark-neutral' : 'text-white'}`}
        />
      }
      arrowIconRTL={
        <ChevronLeft
          className={`w-4 h-4 ${theme === 'dark' ? 'text-neutral-dark-neutral' : 'text-white'}`}
        />
      }
      submenuIconLTR={
        <ChevronRight
          className={`w-4 h-4 ${theme === 'dark' ? 'text-neutral-aqua' : 'text-black'}`}
        />
      }
      submenuIconRTL={
        <ChevronLeft
          className={`w-4 h-4 ${theme === 'dark' ? 'text-neutral-aqua' : 'text-black'}`}
        />
      }
      initialCollapsed={true}
      isLoading={isLoading}
    />
  );
}
