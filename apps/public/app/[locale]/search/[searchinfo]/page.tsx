'use client';

import { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  Search,
  FileText,
  Database,
  BarChart3,
  TrendingUp,
  Folder,
} from 'lucide-react';
import SearchInput from '@/components/SearchInput';
import Link from 'next/link';
import { useSearch } from '@/lib/hooks/useSearch';
import type { AnySearchResult } from '@/lib/types/search';
import { Skeleton } from '@jindc/ui/components/skeleton';

type FilterType = 'all' | 'topics' | 'tables' | 'dashboards' | 'services';

export default function SearchResultsPage() {
  const params = useParams();
  const searchQuery = params.searchinfo as string;
  const { i18n, t } = useTranslation(['homepage', 'sections']);
  const language = i18n.language as 'en' | 'ar';
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('all');

  // Decode the search query from URL
  const decodedQuery = decodeURIComponent(searchQuery || '');

  // Determine which providers to search based on filter
  const getProviders = (filter: FilterType): string | undefined => {
    switch (filter) {
      case 'topics':
        return 'content_nodes';
      case 'tables':
        return 'datasets';
      case 'dashboards':
        return 'dashboards';
      case 'all':
      default:
        return undefined; // Search all providers
    }
  };

  // Determine content node types to filter
  const getContentNodeTypes = (filter: FilterType): string | undefined => {
    if (filter === 'topics') {
      return 'topic,section,folder';
    }
    return undefined;
  };

  // Fetch search results from API
  const {
    data: searchData,
    isLoading,
    error,
  } = useSearch({
    q: decodedQuery,
    limit: 100, // Get more results for grouping
    offset: 0,
    providers: getProviders(selectedFilter),
    type: getContentNodeTypes(selectedFilter),
    is_published: 'true', // Only show published content
    enabled: decodedQuery.length > 0,
  });

  // Filter options
  const filterOptions: {
    value: FilterType;
    labelAr: string;
    labelEn: string;
  }[] = [
    { value: 'all', labelAr: 'الكل', labelEn: 'All' },
    { value: 'topics', labelAr: 'المواضيع', labelEn: 'Topics' },
    { value: 'tables', labelAr: 'الجداول', labelEn: 'Tables' },
    { value: 'dashboards', labelAr: 'لوحات البيانات', labelEn: 'Dashboards' },
    { value: 'services', labelAr: 'الخدمات', labelEn: 'Services' },
  ];

  // Transform API results
  const allSearchResults = useMemo(() => {
    if (!searchData?.results) return [];

    const locale = params.locale as string;

    // Build URL from parent chain
    const buildUrl = (result: AnySearchResult): string => {
      if (result.source === 'content_nodes') {
        // For content nodes, build path from parent chain
        if (result.type === 'topic') {
          return `/${locale}/topics/${result.id}`;
        } else if (result.type === 'section' && result.parent) {
          return `/${locale}/topics/${result.parent.id}/${result.id}`;
        } else if (result.type === 'folder' && result.parent) {
          // Find section in parent chain
          let currentParent: typeof result.parent | null = result.parent;
          while (currentParent && currentParent.type !== 'section') {
            currentParent = currentParent.parent;
          }
          if (currentParent && currentParent.parent) {
            return `/${locale}/topics/${currentParent.parent.id}/${currentParent.id}`;
          }
        }
        return `/${locale}/topics/${result.id}`;
      } else if (result.source === 'datasets') {
        // For datasets, build path from parent chain: dataset -> folder -> section -> topic
        let sectionId: string | null = null;
        let topicId: string | null = null;
        let currentParent: typeof result.parent | null = result.parent;

        while (currentParent) {
          if (currentParent.type === 'section') {
            sectionId = currentParent.id;
          } else if (currentParent.type === 'topic') {
            topicId = currentParent.id;
          }
          currentParent = currentParent.parent;
        }

        if (topicId && sectionId) {
          return `/${locale}/topics/${topicId}/${sectionId}/${result.id}`;
        }
        return `/${locale}/topics/${result.id}`;
      } else if (result.source === 'dashboards') {
        // For dashboards, check if parent is a content node
        if (result.parent && result.parent.type === 'topic') {
          return `/${locale}/topics/${result.parent.id}`;
        }
        // Default dashboard route (you may need to adjust this)
        return `/${locale}/dashboards/${result.id}`;
      }

      return '#';
    };

    return searchData.results.map((result: AnySearchResult) => {
      const title = language === 'ar' ? result.title_ar : result.title_en;
      const description =
        language === 'ar' ? result.description_ar : result.description_en;

      // Determine filter type based on source
      let filterType: FilterType = 'all';
      if (result.source === 'content_nodes') {
        filterType = 'topics';
      } else if (result.source === 'datasets') {
        filterType = 'tables';
      } else if (result.source === 'dashboards') {
        filterType = 'dashboards';
      }

      // Get category from parent chain
      const category =
        result.parent && result.parent.type === 'topic'
          ? language === 'ar'
            ? result.parent.title_ar
            : result.parent.title_en
          : '';

      return {
        id: String(result.id),
        type: result.type,
        filterType,
        title,
        description: description || '',
        category,
        date: '', // API doesn't provide date
        link: buildUrl(result),
        rank: result.rank,
        source: result.source,
      };
    });
  }, [searchData, language, params.locale]);

  // Filter results based on selected filter
  const getFilteredResults = () => {
    if (selectedFilter === 'all') {
      return allSearchResults;
    }
    return allSearchResults.filter(
      (result) => result.filterType === selectedFilter
    );
  };

  const searchResults = getFilteredResults();

  // Group results by filter type for "all" view
  type GroupedResultsType = {
    topics: typeof allSearchResults;
    tables: typeof allSearchResults;
    dashboards: typeof allSearchResults;
    services: typeof allSearchResults;
  };

  const groupedResults: GroupedResultsType = {
    topics: allSearchResults.filter((r) => r.filterType === 'topics'),
    tables: allSearchResults.filter((r) => r.filterType === 'tables'),
    dashboards: allSearchResults.filter((r) => r.filterType === 'dashboards'),
    services: [], // Services filter is not supported by API yet
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'dataset':
        return <Database className="w-5 h-5" />;
      case 'topic':
        return <TrendingUp className="w-5 h-5" />;
      case 'section':
        return <TrendingUp className="w-5 h-5" />;
      case 'folder':
        return <Folder className="w-5 h-5" />;
      case 'dashboard':
        return <BarChart3 className="w-5 h-5" />;
      case 'service':
        return <FileText className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const getTypeLabel = (type: string) => {
    if (language === 'ar') {
      switch (type) {
        case 'dataset':
          return 'مجموعة بيانات';
        case 'topic':
          return 'موضوع';
        case 'section':
          return 'قسم';
        case 'folder':
          return 'مجلد';
        case 'dashboard':
          return 'لوحة معلومات';
        case 'service':
          return 'خدمة';
        default:
          return 'محتوى';
      }
    } else {
      switch (type) {
        case 'dataset':
          return 'Dataset';
        case 'topic':
          return 'Topic';
        case 'section':
          return 'Section';
        case 'folder':
          return 'Folder';
        case 'dashboard':
          return 'Dashboard';
        case 'service':
          return 'Service';
        default:
          return 'Content';
      }
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="shadow-lg h-[250px] sm:px-6 border-b bg-gradient-to-r from-brand-blue to-neutral-aqua dark:bg-none dark:bg-background dark:border-border-primary dark:border-b-2 dark:shadow-drop-shadow rounded-b-xl border-[#DBEAFE]">
        <div className="max-w-7xl h-full px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col gap-6 pt-7 items-start justify-between">
            <div className="w-full flex flex-col gap-3">
              <h1 className="text-4xl font-bold text-neutral-white">
                {language === 'ar' ? 'نتائج البحث' : 'Search Results'}
              </h1>
              {/* Search Bar */}
              <div className="relative w-full max-w-2xl">
                <SearchInput
                  showIcon={true}
                  showButton={true}
                  ButtonText={t('search')}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 mx-6 py-8">
        <div className="flex flex-col gap-8">
          {/* Search Query Info */}
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-brand-steel-blue dark:text-neutral-white" />
            <p className="text-lg text-brand-steel-blue dark:text-neutral-white">
              {language === 'ar' ? (
                <>
                  نتائج البحث عن:{' '}
                  <span className="font-bold">
                    &ldquo;{decodedQuery}&rdquo;
                  </span>
                </>
              ) : (
                <>
                  Search results for:{' '}
                  <span className="font-bold">
                    &ldquo;{decodedQuery}&rdquo;
                  </span>
                </>
              )}
            </p>
            <span className="text-sm text-brand-steel-blue/70 dark:text-neutral-white/70">
              {isLoading ? (
                <Skeleton className="h-4 w-20 inline-block" />
              ) : (
                <>
                  (
                  {selectedFilter === 'all'
                    ? searchData?.count || allSearchResults.length
                    : searchResults.length}{' '}
                  {language === 'ar' ? 'نتيجة' : 'results'})
                </>
              )}
            </span>
          </div>

          {/* Filter Badges */}
          <div className="flex items-center gap-3 flex-wrap">
            {filterOptions.map((filter) => {
              const isSelected = selectedFilter === filter.value;
              return (
                <button
                  key={filter.value}
                  onClick={() => setSelectedFilter(filter.value)}
                  className={`
                    px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                    ${
                      isSelected
                        ? 'bg-brand-blue text-white shadow-md'
                        : 'bg-white dark:bg-background text-brand-steel-blue dark:text-neutral-white border border-gray-300 dark:border-border-primary hover:border-brand-blue dark:hover:border-neutral-aqua'
                    }
                  `}
                >
                  {language === 'ar' ? filter.labelAr : filter.labelEn}
                </button>
              );
            })}
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex flex-col gap-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-neutral-white dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow shadow-[0_10px_30px_rgba(0,0,0,0.08)] border-2 border-neutral-aqua20 rounded-2xl p-6"
                >
                  <div className="flex items-start gap-4">
                    <Skeleton className="w-12 h-12 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Search className="w-16 h-16 text-red-400 mb-4" />
              <h3 className="text-2xl font-bold text-brand-steel-blue dark:text-neutral-white mb-2">
                {language === 'ar' ? 'خطأ في البحث' : 'Search Error'}
              </h3>
              <p className="text-brand-steel-blue/70 dark:text-neutral-white/70">
                {language === 'ar'
                  ? 'حدث خطأ أثناء البحث. يرجى المحاولة مرة أخرى.'
                  : 'An error occurred while searching. Please try again.'}
              </p>
            </div>
          )}

          {/* Search Results */}
          {!isLoading && !error && selectedFilter === 'all' ? (
            // Show grouped sections when "all" is selected
            <div className="flex flex-col gap-10">
              {(
                ['topics', 'tables', 'dashboards', 'services'] as Exclude<
                  FilterType,
                  'all'
                >[]
              ).map((filterType) => {
                const sectionResults = groupedResults[filterType];
                const sectionLabel = filterOptions.find(
                  (f) => f.value === filterType
                );
                if (sectionResults.length === 0) return null;

                return (
                  <div key={filterType} className="flex flex-col gap-4">
                    {/* Section Header */}
                    <div className="flex items-center gap-2 h-6">
                      <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua rounded-2xl h-full" />
                      <span className="text-3xl font-bold text-brand-steel-blue dark:text-neutral-white">
                        {language === 'ar'
                          ? sectionLabel?.labelAr
                          : sectionLabel?.labelEn}
                      </span>
                      <span className="text-sm text-brand-steel-blue/70 dark:text-neutral-white/70">
                        ({sectionResults.length})
                      </span>
                    </div>

                    {/* Section Results */}
                    <div className="flex flex-col gap-4">
                      {sectionResults.map(
                        (result: (typeof allSearchResults)[0]) => (
                          <Link
                            key={result.id}
                            href={result.link}
                            className="group block"
                          >
                            <div className="bg-neutral-white dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow shadow-[0_10px_30px_rgba(0,0,0,0.08)] border-2 border-neutral-aqua20 rounded-2xl p-6 hover:shadow-[0_15px_40px_rgba(0,0,0,0.12)] transition-all duration-300 hover:border-brand-blue dark:hover:border-neutral-aqua">
                              <div className="flex items-start gap-4">
                                {/* Icon */}
                                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-b from-brand-blue to-neutral-aqua flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                                  {getIcon(result.type)}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-3 mb-2">
                                    <span className="text-xs font-semibold text-neutral-aqua bg-neutral-aqua20 px-3 py-1 rounded-full">
                                      {getTypeLabel(result.type)}
                                    </span>
                                    <span className="text-xs text-brand-steel-blue/60 dark:text-neutral-white/60">
                                      {result.category}
                                    </span>
                                    <span className="text-xs text-brand-steel-blue/60 dark:text-neutral-white/60">
                                      {result.date}
                                    </span>
                                  </div>
                                  <h3 className="text-xl font-bold text-brand-steel-blue dark:text-neutral-white mb-2 group-hover:text-brand-blue dark:group-hover:text-neutral-aqua transition-colors">
                                    {result.title}
                                  </h3>
                                  <p className="text-brand-steel-blue/80 dark:text-neutral-white/80 leading-6 line-clamp-2">
                                    {result.description}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </Link>
                        )
                      )}
                    </div>
                  </div>
                );
              })}

              {allSearchResults.length === 0 && !isLoading && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Search className="w-16 h-16 text-gray-400 mb-4" />
                  <h3 className="text-2xl font-bold text-brand-steel-blue dark:text-neutral-white mb-2">
                    {language === 'ar' ? 'لا توجد نتائج' : 'No Results Found'}
                  </h3>
                  <p className="text-brand-steel-blue/70 dark:text-neutral-white/70">
                    {language === 'ar'
                      ? 'جرب البحث بكلمات مختلفة أو تحقق من الإملاء'
                      : 'Try searching with different keywords or check your spelling'}
                  </p>
                </div>
              )}
            </div>
          ) : (
            // Show filtered results when a specific filter is selected
            <div className="flex flex-col gap-4">
              {searchResults.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Search className="w-16 h-16 text-gray-400 mb-4" />
                  <h3 className="text-2xl font-bold text-brand-steel-blue dark:text-neutral-white mb-2">
                    {language === 'ar' ? 'لا توجد نتائج' : 'No Results Found'}
                  </h3>
                  <p className="text-brand-steel-blue/70 dark:text-neutral-white/70">
                    {language === 'ar'
                      ? 'جرب البحث بكلمات مختلفة أو تحقق من الإملاء'
                      : 'Try searching with different keywords or check your spelling'}
                  </p>
                </div>
              ) : (
                searchResults.map((result) => (
                  <Link
                    key={result.id}
                    href={result.link}
                    className="group block"
                  >
                    <div className="bg-neutral-white dark:bg-gradient-dark dark:border-border-primary dark:border-2 dark:shadow-drop-shadow shadow-[0_10px_30px_rgba(0,0,0,0.08)] border-2 border-neutral-aqua20 rounded-2xl p-6 hover:shadow-[0_15px_40px_rgba(0,0,0,0.12)] transition-all duration-300 hover:border-brand-blue dark:hover:border-neutral-aqua">
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-b from-brand-blue to-neutral-aqua flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                          {getIcon(result.type)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-xs font-semibold text-neutral-aqua bg-neutral-aqua20 px-3 py-1 rounded-full">
                              {getTypeLabel(result.type)}
                            </span>
                            <span className="text-xs text-brand-steel-blue/60 dark:text-neutral-white/60">
                              {result.category}
                            </span>
                            <span className="text-xs text-brand-steel-blue/60 dark:text-neutral-white/60">
                              {result.date}
                            </span>
                          </div>
                          <h3 className="text-xl font-bold text-brand-steel-blue dark:text-neutral-white mb-2 group-hover:text-brand-blue dark:group-hover:text-neutral-aqua transition-colors">
                            {result.title}
                          </h3>
                          <p className="text-brand-steel-blue/80 dark:text-neutral-white/80 leading-6 line-clamp-2">
                            {result.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}

          {/* Pagination */}
          {!isLoading &&
            !error &&
            searchData &&
            (selectedFilter === 'all'
              ? allSearchResults.length > 0
              : searchResults.length > 0) && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button
                  disabled={!searchData.previous}
                  onClick={() => {
                    // TODO: Implement pagination navigation
                  }}
                  className="px-4 py-2 rounded-lg bg-neutral-aqua20 text-brand-steel-blue dark:text-neutral-white disabled:opacity-50 cursor-not-allowed hover:bg-neutral-aqua30 transition-colors"
                >
                  {language === 'ar' ? 'السابق' : 'Previous'}
                </button>
                <span className="px-4 py-2 text-brand-steel-blue dark:text-neutral-white">
                  {searchData.count > 0 ? 1 : 0}
                </span>
                <button
                  disabled={!searchData.next}
                  onClick={() => {
                    // TODO: Implement pagination navigation
                  }}
                  className="px-4 py-2 rounded-lg bg-neutral-aqua20 text-brand-steel-blue dark:text-neutral-white disabled:opacity-50 cursor-not-allowed hover:bg-neutral-aqua30 transition-colors"
                >
                  {language === 'ar' ? 'التالي' : 'Next'}
                </button>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
