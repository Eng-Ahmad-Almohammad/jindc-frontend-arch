export interface SupersetAvailableDataset {
  id: number;
  table_name: string;
  columns: string[];
}

export interface SupersetAvailableDatasetsResponse {
  page: number;
  page_size: number;
  total: number;
  results: Array<{
    id: number;
    table_name: string;
  }>;
}

export interface SupersetAvailableDatasetsError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}

export interface SupersetAvailableDatasetsApiResponse {
  status: number;
  data?: SupersetAvailableDatasetsResponse;
  error?: SupersetAvailableDatasetsError;
}
