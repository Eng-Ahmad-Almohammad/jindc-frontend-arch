export interface PublicDataset {
  id: string;
  superset_id: number;
  table_name: string;
  database_name: string;
  schema: string;
  description: string;
  selected_columns: string[];
  selected_metrics: Array<{
    metric_name: string;
    expression: string;
  }>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DatasetQueryContext {
  query_context?: {
    datasource: {
      id: number;
      type: string;
    };
    queries: Array<{
      columns: string[];
      metrics: string[];
      orderby?: Array<[string, boolean]>;
      filters?: Array<{
        col: string;
        op: string;
        val: string | number;
      }>;
      row_limit?: number;
    }>;
    form_data?: {
      datasource: string;
    };
  };
}

export interface DatasetDataRow {
  [columnName: string]: unknown;
}

export interface QueryResult {
  data: DatasetDataRow[];
  colnames: string[];
  rowcount: number;
  query?: string;
  status: string;
}

export interface DatasetDataResponse {
  result: QueryResult[];
  cache_key?: string;
  cache_timeout?: number;
}
