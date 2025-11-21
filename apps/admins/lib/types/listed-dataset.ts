export interface ListedDatasetNodeHierarchy {
  id: string;
  type: 'folder' | 'section' | 'topic';
  title_en: string;
  title_ar: string;
  parent: ListedDatasetNodeHierarchy | null;
}

export interface ListedDatasetItem {
  id: number;
  superset_dataset_id: string;
  name_en: string;
  name_ar: string;
  is_published: boolean;
  node: string;
  node_hierarchy: ListedDatasetNodeHierarchy;
  selected_columns: string[];
  created_at: string;
  updated_at: string;
}

export interface ListedDatasetsPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: ListedDatasetItem[];
}

export interface ListedDatasetsApiError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface ListedDatasetsApiResponse {
  status: number;
  data?: ListedDatasetsPage;
  error?: ListedDatasetsApiError;
}
