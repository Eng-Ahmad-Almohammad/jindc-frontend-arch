'use client';
import React, { useState } from 'react';
import { Tree } from 'react-arborist';
import { useCategoryContents } from '@/lib/hooks/useCategoryContents';
import type { CategoryNode } from '@/lib/types/category';

import { Button } from '@jindc/ui/components/button';
import { useCategoryTree } from '@/lib/hooks/useCategoryTree';
import { ChevronDown } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import DashboardList from '@/components/DashboardList';
import DashboardViewer from '@/components/DashboardViewer';
import { PublishedDashboard } from '@/lib/types/dashboard';
import { getPublishedDashboard } from '@/lib/actions/dashboard-actions';
import { useRouter } from 'next/navigation';
import { ReactQueryProvider } from '../../../../components/ReactQueryProvider';
type ViewMode = 'tree' | 'list' | 'viewer';

interface CategoryPageProps {
  params: Promise<{
    id: string;
    locale: string;
  }>;
}

function CategoryContent({ params }: CategoryPageProps) {
  const router = useRouter();
  const { id } = React.use(params);
  const { data, isLoading, isError, error } = useCategoryTree(id);
  const [subCategoryId, setSubCategoryId] = useState(id);
  const { data: subData } = useCategoryContents(subCategoryId);
  const getIcon = (nodeOrItem: {
    isOpen?: boolean;
    data?: { type?: string; counts?: { total?: number } };
  }) => {
    const isOpen = nodeOrItem?.isOpen;
    if (!isOpen) {
      return (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4">
            {(nodeOrItem?.data?.counts?.total ?? 0) > 0 && (
              <ChevronRight size={16} />
            )}
          </div>
          {nodeOrItem?.data?.type === 'folder'
            ? '📂'
            : nodeOrItem?.data?.type === 'dataset'
              ? '📄'
              : nodeOrItem?.data?.type === 'dashboard'
                ? '📊'
                : ''}
        </div>
      );
    } else {
      return (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4">
            {(nodeOrItem?.data?.counts?.total ?? 0) > 0 && (
              <ChevronDown size={16} />
            )}
          </div>
          {nodeOrItem?.data?.type === 'folder'
            ? '📂'
            : nodeOrItem?.data?.type === 'dataset'
              ? '📄'
              : nodeOrItem?.data?.type === 'dashboard'
                ? '📊'
                : ''}
        </div>
      );
    }

    const type = nodeOrItem?.data?.type;
    switch (type) {
      case 'folder':
        return '📂';
      case 'dataset':
        return '📄';
      case 'dashboard':
        return '📊';
      default:
        return '';
    }
  };
  const handleFolderClick = (
    nodeOrItem: { data?: { type?: string } },
    id: string
  ) => {
    if (nodeOrItem?.data?.type === 'folder') {
      setSubCategoryId(id);
    }
  };
  const [selectedDashboard, setSelectedDashboard] =
    useState<PublishedDashboard | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('tree');
  const handleDashboardClick = (dashboard: PublishedDashboard) => {
    setSelectedDashboard(dashboard);
    setViewMode('viewer');
  };
  const handleGoToParent = () => {
    const crumbs = subData?.breadcrumbs ?? [];
    if (Array.isArray(crumbs) && crumbs.length >= 2) {
      const parentId = crumbs[crumbs.length - 2]?.id;
      if (parentId) setSubCategoryId(parentId as string);
      return;
    }
    const parentFallback = subData?.category?.parent;
    if (parentFallback) setSubCategoryId(parentFallback as string);
  };
  const handleBackToList = () => {
    setViewMode('tree');
    setSelectedDashboard(null);
  };
  if (viewMode === 'viewer' && selectedDashboard) {
    return (
      <DashboardViewer
        dashboard={selectedDashboard}
        onBack={handleBackToList}
      />
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="min-h-screen">
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-4">
                <Button onClick={() => setViewMode('tree')} variant="outline">
                  Back to Category
                </Button>
                <h1 className="text-2xl font-bold text-gray-900">
                  All Dashboards
                </h1>
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <DashboardList onDashboardClick={handleDashboardClick} />
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen">
      <div className="max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className=" rounded-lg ">
          <div className="flex justify-between px-3 items-center">
            <h1 className="text-2xl px-6 font-bold text-gray-900 mb-4 dark:text-gray-100">
              Category Details
            </h1>
            <div className="flex gap-2"></div>
          </div>
          <div className="flex gap-4">
            <div className="bg-white shadow p-6 rounded-lg w-1/3 dark:bg-gray-800">
              {isLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-8 bg-gray-100 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : isError ? (
                <div className="text-sm text-red-600">
                  Failed to load children: {String(error)}
                </div>
              ) : (
                <Tree
                  key={id}
                  data={data?.items as CategoryNode[]}
                  openByDefault={false}
                  childrenAccessor="items"
                  rowHeight={40}
                  selectionFollowsFocus={true}
                >
                  {({ node, style }) => (
                    <div
                      style={{
                        ...style,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        // Indent children relative to their depth in the tree
                        paddingLeft: `${12 + node.level * 16}px`,
                        borderRadius: '6px',
                        margin: '2px 0',
                        backgroundColor: node.isSelected
                          ? '#dbeafe'
                          : 'transparent',
                        transition: 'background-color 0.2s',
                      }}
                      className="hover:bg-blue-50"
                    >
                      {/* أيقونة الملف أو المجلد */}
                      <span
                        onClick={() => {
                          node.toggle();
                          handleFolderClick(node, node.data?.id as string);
                        }}
                        className="flex items-center gap-2  py-1 cursor-pointer hover:text-blue-600 transition-colors"
                      >
                        <span className="text-lg">{getIcon(node)}</span>
                        <span className="font-medium text-gray-900">
                          {node.data.name}
                        </span>
                      </span>
                    </div>
                  )}
                </Tree>
              )}
            </div>
            <div className="bg-white shadow rounded-lg w-full dark:bg-gray-800">
              <div className="p-6">
                <div className="bg-gray-50 rounded-lg p-4 min-h-[400px] dark:bg-gray-700">
                  {subData?.items ? (
                    <div className="space-y-2">
                      {/* Parent directory link */}
                      <div
                        onClick={handleGoToParent}
                        className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700"
                      >
                        <span className="text-lg">📁</span>
                        <span className="font-medium text-gray-900">..</span>
                        <span className="text-sm text-gray-500 ml-auto">
                          Parent Directory
                        </span>
                      </div>

                      {/* Folder contents */}
                      {(subData?.items || []).map((item) => (
                        <div
                          key={item.id}
                          onClick={async () => {
                            console.log('Item:', item);
                            if (item.type === 'folder') {
                              setSubCategoryId(item.id as string);
                            } else if (item.type === 'dashboard') {
                              // Create a proper dashboard object for the viewer
                              console.log(
                                'Dashboard item metadata:',
                                item.metadata
                              );
                              console.log('Dashboard item full data:', item);

                              // Try to extract the correct Superset ID from metadata
                              const supersetId =
                                item.metadata?.superset_id ||
                                item.metadata?.id ||
                                item.metadata?.dashboard_id ||
                                item.id;

                              // Check if we have valid Superset identifiers
                              if (
                                !item.metadata?.superset_id &&
                                !item.metadata?.id &&
                                !item.metadata?.dashboard_id
                              ) {
                                console.warn(
                                  'No Superset ID found in metadata for dashboard:',
                                  item.name
                                );
                                console.log(
                                  'Available metadata keys:',
                                  Object.keys(item.metadata || {})
                                );

                                // Try to fetch the dashboard from the published dashboards API as a fallback
                                try {
                                  console.log(
                                    'Attempting to fetch dashboard from published dashboards API...'
                                  );
                                  const publishedDashboard =
                                    await getPublishedDashboard(item.id);
                                  console.log(
                                    'Fetched published dashboard:',
                                    publishedDashboard
                                  );
                                  handleDashboardClick(publishedDashboard);
                                  return;
                                } catch (error) {
                                  console.error(
                                    'Failed to fetch dashboard from published dashboards API:',
                                    error
                                  );
                                  return;
                                }
                              }

                              const dashboard: PublishedDashboard = {
                                id: item.id,
                                uuid:
                                  item.metadata?.uuid ||
                                  item.metadata?.embed_uuid ||
                                  item.id,
                                embed_uuid: item.metadata?.embed_uuid,
                                title: item.name,
                                url:
                                  item.metadata?.url ||
                                  `/superset/dashboard/${supersetId}/`,
                                thumbnail_url: item.thumbnail_url || '',
                                is_active: true,
                                created_at: item.created_at,
                                updated_at: item.updated_at,
                                superset_id: supersetId,
                              };

                              console.log('Extracted supersetId:', supersetId);
                              console.log(
                                'Created dashboard object:',
                                dashboard
                              );
                              handleDashboardClick(dashboard);
                            } else if (item.type === 'dataset') {
                              router.push(
                                `/datasets/${item.metadata?.superset_id}`
                              );
                            } else {
                              console.log('Unknown item type:', item);
                            }
                          }}
                          className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700    dark:text-gray-100"
                        >
                          <span className="text-lg">
                            {item.type === 'folder'
                              ? '📂'
                              : item.type === 'dataset'
                                ? '📄'
                                : '📊'}
                          </span>
                          <span className="font-medium text-gray-900 dark:text-gray-100">
                            {item.name}
                          </span>
                          <span className="text-sm text-gray-500 ml-auto">
                            {item.type === 'folder'
                              ? `${item?.metadata?.descendants_count?.folders ?? 0} subfolders`
                              : item.type}
                          </span>
                          <span className="text-sm text-gray-500 ml-4">
                            {item.updated_at}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      <div className="text-center">
                        <div className="text-4xl mb-4">📁</div>
                        <p className="text-lg font-medium">
                          No folder selected
                        </p>
                        <p className="text-sm">
                          Click on a folder in the tree to view its contents
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <ReactQueryProvider locale="en">
      <CategoryContent params={params} />
    </ReactQueryProvider>
  );
}
