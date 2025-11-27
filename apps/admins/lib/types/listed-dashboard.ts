export interface ListedDashboardEntityInfo {
  id: string;
  type: string;
  name_en?: string;
  name_ar?: string;
}

export interface ListedDashboardItem {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string;
  description_ar?: string;
  superset_dashboard_id: string;
  embed_uuid: string;
  is_published: boolean;
  entity_type: string;
  entity_id: string;
  entity_info: ListedDashboardEntityInfo;
  created_at: string;
  updated_at: string;
}

export interface ListedDashboardsPage {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results: ListedDashboardItem[];
}

export interface ListedDashboardsApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface ListedDashboardsApiResponse {
  status: number;
  data?: ListedDashboardsPage;
  error?: ListedDashboardsApiError;
}

