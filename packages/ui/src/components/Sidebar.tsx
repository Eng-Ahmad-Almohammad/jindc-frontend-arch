'use client';
import { useState, useEffect } from 'react';
import { Sidebar, Menu, MenuItem } from 'react-pro-sidebar';
import Image from 'next/image';
import * as LucideIcons from 'lucide-react';
import { Loader } from 'lucide-react';

export interface SidebarMenuItem {
  /**
   * Unique identifier for the menu item
   */
  id: string;
  /**
   * Label/text to display for the menu item
   */
  label: string;
  /**
   * Icon path (URL or path to icon image)
   */
  icon: React.ReactNode;
  /**
   * Optional click handler for the menu item
   */
  onClick?: () => void;
  /**
   * Whether the menu item has a submenu indicator
   */
  hasSubmenu?: boolean;
  /**
   * Submenu items to display when this menu item is expanded
   */
  submenuItems?: SidebarSubmenuItem[];
  /**
   * Submenu arrow icon path
   */
  showBorder?: boolean;
}

export interface SidebarSection {
  id: string | number;
  name: string;
  /**
   * Optional click handler for the section
   */
  onClick?: () => void;
  /**
   * Optional handler for "show more" action
   */
  onShowMore?: () => void;
}

export interface SidebarSubmenuItem {
  id: string | number;
  name: string;
  /**
   * Icon path (URL or path to icon image) or Lucide icon name for the submenu item
   */
  icon?: string;
  /**
   * Icon width (default: 20)
   */
  iconWidth?: number;
  /**
   * Icon height (default: 20)
   */
  iconHeight?: number;
  submenuIconLTR?: React.ReactNode;
  submenuIconRTL?: React.ReactNode;
  onClick: () => void;
  sections?: SidebarSection[];
  onShowMore?: () => void;
}

export interface SidebarProps {
  /**
   * Array of menu items to display in the sidebar
   */
  menuItems: SidebarMenuItem[];
  /**
   * Header icon path
   */
  headerIcon: string;
  /**
   * Header title text
   */
  headerTitle: string;
  /**
   * Header subtitle/details text
   */
  headerSubtitle: string;
  /**
   * Current locale/language (e.g., 'en', 'ar')
   */
  currentLocale: string;
  /**
   * Submenu arrow icon for LTR (left-to-right) languages
   */
  submenuIconLTR: React.ReactNode;
  /**
   * Submenu arrow icon for RTL (right-to-left) languages
   */
  submenuIconRTL: React.ReactNode;
  /**
   * Collapsed arrow icon for LTR (left-to-right) languages
   */
  arrowIconLTR: React.ReactNode;
  /**
   * Collapsed arrow icon for RTL (right-to-left) languages
   */
  arrowIconRTL: React.ReactNode;
  /**
   * Initial collapsed state (default: true)
   */
  initialCollapsed?: boolean;
  /**
   * Custom className for the sidebar container
   */
  className?: string;
  /**
   * Whether the sidebar is loading
   */
  isLoading?: boolean;
}

export default function SidebarMenu({
  menuItems,
  headerIcon,
  headerTitle,
  headerSubtitle,
  currentLocale,
  submenuIconLTR,
  submenuIconRTL,
  arrowIconLTR,
  arrowIconRTL,
  initialCollapsed = true,
  className = '',
  isLoading = false,
}: SidebarProps): React.ReactElement {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [mounted, setMounted] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Set<string | number>>(
    new Set()
  );
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set()
  );
  const [expandedSubmenus, setExpandedSubmenus] = useState<Set<string>>(
    new Set()
  );
  const [isScrolled, setIsScrolled] = useState(false);

  // Helper function to convert icon key to component name
  function toComponentName(iconKey: string): string {
    return iconKey
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');
  }

  // Helper function to check if icon is a Lucide icon name or image path
  function isLucideIcon(icon: string): boolean {
    // Check if it's an image path (starts with / or http)
    if (
      icon.startsWith('/') ||
      icon.startsWith('http://') ||
      icon.startsWith('https://')
    ) {
      return false;
    }
    // Otherwise, assume it's a Lucide icon name
    return true;
  }
  // Helper function to render icon (either Lucide icon or Image)
  function renderIcon(
    icon: string | undefined,
    iconWidth?: number,
    iconHeight?: number,
    alt?: string
  ): React.ReactNode {
    if (!icon) return null;

    if (isLucideIcon(icon)) {
      const IconComponent = (
        LucideIcons as unknown as Record<
          string,
          React.ComponentType<{ className?: string }>
        >
      )[toComponentName(icon)];
      if (IconComponent) {
        return <IconComponent className="w-4 h-4" />;
      }
    }

    // Fallback to Image component
    return (
      <Image
        src={icon}
        width={iconWidth || 20}
        height={iconHeight || 20}
        alt={alt || 'Icon'}
      />
    );
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      setIsScrolled(scrollTop > 0);
    };

    window.addEventListener('scroll', handleScroll);
    // Check initial scroll position
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (collapsed) {
      setOpenSubmenu(null);
      setOpenSections(new Set());
      setExpandedSections(new Set());
      setExpandedSubmenus(new Set());
    }
  }, [collapsed]);

  const handleSubmenuItemClick = (
    subItem: SidebarSubmenuItem,
    parentId: string
  ) => {
    if (subItem.sections && subItem.sections.length > 0) {
      const sectionKey = `${parentId}-${subItem.id}`;
      setOpenSections((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(sectionKey)) {
          newSet.delete(sectionKey);
          // Reset expanded state when closing sections
          setExpandedSections((expandedPrev) => {
            const expandedNewSet = new Set(expandedPrev);
            expandedNewSet.delete(sectionKey);
            return expandedNewSet;
          });
        } else {
          newSet.add(sectionKey);
        }
        return newSet;
      });
    } else if (subItem.onClick) {
      subItem.onClick();
      setCollapsed(true);
    }
  };

  const handleMenuItemClick = (item: SidebarMenuItem) => {
    // If sidebar is collapsed, directly navigate to the item's path
    if (collapsed) {
      if (item.onClick) {
        item.onClick();
      }
      return;
    }

    // If sidebar is open, handle submenu or navigation
    if (item.hasSubmenu && item.submenuItems) {
      const isOpening = openSubmenu !== item.id;
      setOpenSubmenu(isOpening ? item.id : null);
      // Reset expanded state when closing submenu
      if (!isOpening) {
        setExpandedSubmenus((prev) => {
          const newSet = new Set(prev);
          newSet.delete(item.id);
          return newSet;
        });
      }
    } else if (item.onClick) {
      item.onClick();
      setCollapsed(true);
    }
  };

  if (!mounted) return <></>;

  return (
    <>
      {/* Dark overlay when sidebar is expanded */}
      {!collapsed && (
        <div
          className="fixed inset-0 bg-sidebar-overlay z-40"
          onClick={() => setCollapsed(true)}
        />
      )}

      <div
        className={`flex pt-1 fixed z-50 transition-all duration-300 ${
          isScrolled ? 'top-0 h-screen' : 'top-[119px] h-[90%]'
        } ${className}`}
      >
        <Sidebar
          collapsed={collapsed}
          className={`bg-white dark:bg-gradient-dark dark:shadow-drop-shadow dark:border-x-2 dark:!border-border-primary shadow-md overflow-hidden !w-[60px] ${
            collapsed ? 'hidden md:block' : ''
          }`}
          width="360px"
          collapsedWidth="60px"
        >
          <Menu>
            {/* Header */}
            <MenuItem
              disabled
              icon={
                <Image
                  src={headerIcon}
                  width={35}
                  height={35}
                  alt="Icon"
                  className="bg-brand-primary-royal-blue dark:bg-neutral-aqua p-[3px] rounded-lg"
                />
              }
              className="flex flex-col bg-neutral-aqua20 p-1  items-center justify-center py-4 mb-8"
            >
              {!collapsed && (
                <div className="flex flex-col items-start w-[90%] justify-center">
                  <h1 className="px-2 text-sidebar-header-title">
                    {headerTitle}
                  </h1>
                  <p className="px-2 text-sidebar-header-subtitle font-medium text-sm">
                    {headerSubtitle}
                  </p>
                </div>
              )}
            </MenuItem>

            {/* Menu Items */}
            <div className="flex flex-col gap-2 w-[90%] m-auto">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className={
                    item.showBorder ? 'border-b border-gray-300 pb-2' : 'py-2'
                  }
                >
                  <MenuItem
                    icon={item.icon}
                    className="group px-1 rounded-full hover:rounded-full"
                    onClick={() => handleMenuItemClick(item)}
                  >
                    {item.hasSubmenu ? (
                      <div className="flex items-center gap-2 dark:group-hover:text-border-primary">
                        {item.label}
                        {currentLocale === 'en'
                          ? submenuIconLTR
                          : submenuIconRTL}
                      </div>
                    ) : (
                      <div className="dark:group-hover:text-border-primary">
                        {item.label}
                      </div>
                    )}
                  </MenuItem>

                  {/* Submenu Items */}
                  {!collapsed &&
                    item.hasSubmenu &&
                    openSubmenu === item.id &&
                    item.submenuItems && (
                      <div
                        className={`mt-2 flex flex-col gap-1  ${
                          currentLocale === 'ar' ? 'mr-4' : 'ml-4'
                        }`}
                      >
                        {(() => {
                          const isSubmenuExpanded = expandedSubmenus.has(
                            item.id
                          );
                          const submenuItemsToShow = isSubmenuExpanded
                            ? item.submenuItems
                            : item.submenuItems.slice(0, 4);
                          const hasMoreSubmenuItems =
                            item.submenuItems.length > 4;

                          return (
                            <>
                              {isLoading ? (
                                <div className="flex items-center justify-center py-8">
                                  <Loader className="w-4 h-4 animate-spin text-brand-blue" />
                                </div>
                              ) : (
                                <>
                                  {submenuItemsToShow.map((subItem) => {
                                    const sectionKey = `${item.id}-${subItem.id}`;
                                    const hasSections =
                                      subItem.sections &&
                                      subItem.sections.length > 0;
                                    const isSectionsOpen =
                                      openSections.has(sectionKey);

                                    return (
                                      <div
                                        key={subItem.id}
                                        className="flex flex-col"
                                      >
                                        <MenuItem
                                          icon={renderIcon(
                                            subItem.icon,
                                            subItem.iconWidth,
                                            subItem.iconHeight,
                                            subItem.name
                                          )}
                                          className="group px-1 rounded-full dark:group-hover:text-border-primary font-light h-[3rem] submenu-items hover:rounded-full text-sm"
                                          onClick={() =>
                                            handleSubmenuItemClick(
                                              subItem,
                                              item.id
                                            )
                                          }
                                        >
                                          <div className="flex items-center gap-2 dark:group-hover:text-border-primary">
                                            {subItem.name}
                                            {hasSections &&
                                              (currentLocale === 'en'
                                                ? submenuIconLTR
                                                : submenuIconRTL)}
                                          </div>
                                        </MenuItem>

                                        {/* Sections */}
                                        {hasSections &&
                                          isSectionsOpen &&
                                          subItem.sections && (
                                            <div
                                              className={`mt-1 flex  flex-col relative ${
                                                currentLocale === 'ar'
                                                  ? 'mr-6'
                                                  : 'ml-6'
                                              }`}
                                            >
                                              {/* Vertical line */}
                                              <div
                                                className={`absolute top-0 bottom-0 w-[1px] bg-gray-300 ${
                                                  currentLocale === 'ar'
                                                    ? 'right-0'
                                                    : 'left-0'
                                                }`}
                                              />

                                              <div
                                                className={`flex flex-col gap-1 ${
                                                  currentLocale === 'ar'
                                                    ? 'pr-4'
                                                    : 'pl-4'
                                                }`}
                                              >
                                                {(() => {
                                                  const sectionKey = `${item.id}-${subItem.id}`;
                                                  const isExpanded =
                                                    expandedSections.has(
                                                      sectionKey
                                                    );
                                                  const sectionsToShow =
                                                    isExpanded
                                                      ? subItem.sections
                                                      : subItem.sections.slice(
                                                          0,
                                                          3
                                                        );
                                                  const hasMore =
                                                    subItem.sections.length > 3;

                                                  return (
                                                    <>
                                                      {sectionsToShow.map(
                                                        (section) => (
                                                          <MenuItem
                                                            key={section.id}
                                                            className=" px-1 rounded-full submenu-items !h-[40px] font-light hover:rounded-full text-sm dark:hover:text-border-primary"
                                                            onClick={() => {
                                                              if (
                                                                section.onClick
                                                              ) {
                                                                section.onClick();
                                                                setCollapsed(
                                                                  true
                                                                );
                                                              }
                                                            }}
                                                          >
                                                            {section.name}
                                                          </MenuItem>
                                                        )
                                                      )}
                                                      {hasMore &&
                                                        !isExpanded && (
                                                          <MenuItem
                                                            className=" px-1 rounded-full  !h-[40px] font-light hover:rounded-full text-sm dark:hover:text-border-primary"
                                                            onClick={() => {
                                                              // Use section.onShowMore if available (navigates to topic page),
                                                              // otherwise fall back to subItem.onClick
                                                              const firstSection =
                                                                subItem
                                                                  .sections?.[0];
                                                              if (
                                                                firstSection?.onShowMore
                                                              ) {
                                                                firstSection.onShowMore();
                                                              } else if (
                                                                subItem.onClick
                                                              ) {
                                                                subItem.onClick();
                                                              }
                                                              setCollapsed(
                                                                true
                                                              );
                                                            }}
                                                          >
                                                            {currentLocale ===
                                                            'en'
                                                              ? 'View More :'
                                                              : 'عرض المزيد :'}
                                                          </MenuItem>
                                                        )}
                                                    </>
                                                  );
                                                })()}
                                              </div>
                                            </div>
                                          )}
                                      </div>
                                    );
                                  })}
                                  {hasMoreSubmenuItems &&
                                    !isSubmenuExpanded && (
                                      <MenuItem
                                        className=" px-1 rounded-full hover:rounded-full text-sm dark:hover:text-border-primary"
                                        onClick={() => {
                                          // setExpandedSubmenus((prev) => {
                                          //   const newSet = new Set(prev);
                                          //   newSet.add(item.id);
                                          //   return newSet;
                                          // });
                                          setCollapsed(true);
                                          item.onClick?.();
                                        }}
                                      >
                                        {currentLocale === 'en'
                                          ? 'View More :'
                                          : 'عرض المزيد :'}
                                      </MenuItem>
                                    )}
                                </>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    )}
                </div>
              ))}
            </div>
          </Menu>
        </Sidebar>

        {/* Toggle Button */}
        <button
          className={`group ${currentLocale === 'ar' ? 'rounded-l-2xl' : 'rounded-r-2xl'} bg-gradient-to-r from-brand-blue to-neutral-aqua
 text-neutral-white w-4 mt-[15rem] h-16 md:h-24 hover:w-5 top-9 hover:shadow-[2px_0px_32px_-2px_black] transition-all duration-300 ease-in-out dark:bg-none dark:bg-neutral-aqua`}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed
            ? currentLocale === 'en'
              ? arrowIconLTR
              : arrowIconRTL
            : currentLocale === 'en'
              ? arrowIconRTL
              : arrowIconLTR}
        </button>
      </div>
    </>
  );
}
