export interface AvailableDataset {
  id: number;
  table_name: string;
  database: {
    id: number;
    database_name: string;
  };
  schema: string;
  description: string;
  owners: Array<{
    id: number;
    username: string;
  }>;
  kind: string;
  sql: string | null;
  columns: Array<{
    id: number;
    column_name: string;
    type: string;
    verbose_name: string;
    is_dttm: boolean;
    filterable: boolean;
    groupby: boolean;
  }>;
  metrics: Array<{
    id: number;
    metric_name: string;
    metric_type: string;
    expression: string;
    verbose_name: string;
    description: string;
  }>;
}
