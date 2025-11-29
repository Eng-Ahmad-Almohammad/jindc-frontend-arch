/**
 * Parent object in search results (recursive structure)
 */
export interface SearchResultParent {
  id: string;
  type: string;
  title_en: string;
  title_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  code?: string;
  parent: SearchResultParent | null;
}

/**
 * Base search result interface
 */
export interface SearchResult {
  id: string | number;
  type: string;
  title_en: string;
  title_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  parent: SearchResultParent | null;
  rank: number | null;
  source: 'content_nodes' | 'datasets' | 'dashboards';
}

/**
 * Content node search result (topics, sections, folders)
 */
export interface ContentNodeSearchResult extends SearchResult {
  source: 'content_nodes';
  type: 'topic' | 'section' | 'folder';
}

/**
 * Dataset search result
 */
export interface DatasetSearchResult extends SearchResult {
  source: 'datasets';
  type: 'dataset';
  superset_dataset_id: string;
  is_published: boolean;
}

/**
 * Dashboard search result
 */
export interface DashboardSearchResult extends SearchResult {
  source: 'dashboards';
  type: 'dashboard';
  superset_dashboard_id: string;
  embed_uuid: string | null;
  is_published: boolean;
}

/**
 * Union type for all search result types
 */
export type AnySearchResult =
  | ContentNodeSearchResult
  | DatasetSearchResult
  | DashboardSearchResult;

/**
 * Search API response
 */
export interface SearchApiResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: AnySearchResult[];
}

/**
 * Search query parameters
 */
export interface SearchParams {
  q: string;
  limit?: number;
  offset?: number;
  providers?: string;
  type?: string;
  is_published?: string;
}
