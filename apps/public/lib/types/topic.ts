export interface Topic {
  id: string;
  type: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  parent: null;
  children_count: number;
  kpi_count: number;
  has_metadata: boolean;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, unknown>;
  folder_count?: number;
  dataset_count?: number;
  name: string;
  icon: string;
  banner: string;
  topic_metadata?: TopicMetadata | null;
  description: string | null;
}

export interface TopicMetadata {
  id: string;
  node: number;
  icon: string;
  logo: string;
  banner: string;
  quality_standards_file?: string | null;
  created_at: string;
  updated_at: string;
}
