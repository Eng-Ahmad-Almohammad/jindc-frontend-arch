export interface KPIPlacement {
  id: string;
  entity_type: 'main' | 'gov' | 'topic' | 'section';
  entity_id: string;
  entity_info: {
    id: string;
    type?: string;
    code?: string;
    name_en?: string;
    name_ar?: string;
  };
  created_at: string;
  updated_at: string;
}

export interface KPI {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  superset_dataset_id: string;
  has_arrow: boolean;
  last_value: string | null;
  value: string;
  icon: string;
  placements?: KPIPlacement[];
  placements_count?: number;
  created_at: string;
  updated_at: string;
}

export interface KPIApiError {
  error?: string;
  detail?: string | string[];
  [key: string]: unknown;
}

export interface KPIListApiResponse {
  status: number;
  data?: KPI[];
  error?: KPIApiError;
}
