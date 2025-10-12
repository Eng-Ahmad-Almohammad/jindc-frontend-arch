export interface PublishedDataset {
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
