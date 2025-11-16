'use client';
import { useState, useEffect } from 'react';
import { Sidebar, Menu, MenuItem } from 'react-pro-sidebar';
import Image from 'next/image';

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
  icon: string;
  /**
   * Icon width (default: 20)
   */
  iconWidth?: number;
  /**
   * Icon height (default: 20)
   */
  iconHeight?: number;
  /**
   * Optional click handler for the menu item
   */
  onClick?: () => void;
  /**
   * Whether the menu item has a submenu indicator
   */
  hasSubmenu?: boolean;
  /**
   * Submenu arrow icon path
   */
  submenuIcon?: string;
  /**
   * Whether to show a border below this item
   */
  showBorder?: boolean;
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
   * Collapsed arrow icon for LTR (left-to-right) languages
   */
  arrowIconLTR: string;
  /**
   * Collapsed arrow icon for RTL (right-to-left) languages
   */
  arrowIconRTL: string;
  /**
   * Initial collapsed state (default: true)
   */
  initialCollapsed?: boolean;
  /**
   * Custom className for the sidebar container
   */
  className?: string;
}

export default function SidebarMenu({
  menuItems,
  headerIcon,
  headerTitle,
  headerSubtitle,
  currentLocale,
  arrowIconLTR,
  arrowIconRTL,
  initialCollapsed = true,
  className = '',
}: SidebarProps): React.ReactElement {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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
        className={`flex h-[90%] rounded-md pt-1 fixed top-[114px] z-50 ${className}`}
      >
        <Sidebar
          collapsed={collapsed}
          className={`bg-white rounded-md shadow-md overflow-hidden !w-[60px] ${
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
                  className="bg-sidebar-header-icon p-[3px] rounded-lg"
                />
              }
              className="flex flex-col bg-sidebar-header p-1 rounded-t-md items-center justify-center py-4 mb-8"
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
                    item.showBorder ? 'border-b border-gray-300 py-2' : 'py-2'
                  }
                >
                  <MenuItem
                    icon={
                      <Image
                        src={item.icon}
                        width={item.iconWidth || 20}
                        height={item.iconHeight || 20}
                        alt={item.label}
                      />
                    }
                    className="px-1 rounded-full hover:rounded-full"
                    onClick={item.onClick}
                  >
                    {item.hasSubmenu ? (
                      <div className="flex items-center gap-2">
                        {item.label}
                        {item.submenuIcon && (
                          <Image
                            src={item.submenuIcon}
                            width={20}
                            height={20}
                            alt="Arrow"
                          />
                        )}
                      </div>
                    ) : (
                      item.label
                    )}
                  </MenuItem>
                </div>
              ))}
            </div>
          </Menu>
        </Sidebar>

        {/* Toggle Button */}
        <button
          className={`group ${currentLocale === 'ar' ? 'rounded-l-2xl' : 'rounded-r-2xl'} bg-gradient-to-t from-[#3B82F6] to-[#1D4ED8]
 text-white w-4 mt-[9rem] h-16 md:h-24 hover:w-5 top-9 hover:shadow-[2px_0px_32px_-2px_black] transition-all duration-300 ease-in-out`}
          onClick={() => setCollapsed(!collapsed)}
        >
          {currentLocale === 'en' ? (
            <Image
              src={arrowIconLTR}
              width={100}
              height={100}
              alt="Arrow"
              className={`${
                collapsed ? '' : 'rotate-180'
              } h-6 md:h-8 group-hover:h-8 md:group-hover:h-10 transition-all duration-300 ease-in-out invert brightness-0 contrast-100`}
            />
          ) : (
            <Image
              src={arrowIconRTL}
              width={100}
              height={100}
              alt="Arrow"
              className={`${
                collapsed ? '0' : 'rotate-180'
              } h-6 md:h-8 group-hover:h-8 md:group-hover:h-10 transition-all duration-300 ease-in-out invert brightness-0 contrast-100`}
            />
          )}
        </button>
      </div>
    </>
  );
}
