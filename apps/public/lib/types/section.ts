export interface Section {
  id: string;
  type: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  parent: string;
  children_count: number;
  kpi_count: number;
  has_metadata: boolean;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, unknown>;
  folder_count?: number;
  dataset_count?: number;
  children_hierarchy?: Section[];
  datasets?: Dataset[];
  dashboards?: Dashboard[];
}
export interface Dataset {
  id: string;
  name_en: string;
  name_ar: string;
  created_at: string;
  updated_at: string;
}

export interface SectionMetadata {
  id: number;
  node: string;
  methodology_en?: string | null;
  methodology_ar?: string | null;
  metadata_file?: string | null;
  created_at: string;
  updated_at: string;
}
export interface Dashboard {
  id: string;
  name_en: string;
  name_ar: string;
  created_at: string;
  updated_at: string;
}