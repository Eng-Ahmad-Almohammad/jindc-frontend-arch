export interface Dataset {
  id: number;
  name_en: string;
  name_ar: string;
  superset_dataset_id: string;
  is_published: boolean;
}

export interface Folder {
  id: string;
  name_en: string;
  name_ar: string;
  datasets: Dataset[];
  metadata?: TopicMetadata | null;
  description_en?: string | null;
  description_ar?: string | null;
  sections?: Section[];
}

export interface Section {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  folders: Folder[];
  metadata?: TopicMetadata | null;
  // Note: Sections can also contain nested sections when used as a subtree
  sections?: Section[];
}

export interface TopicMetadata {
  id: string;
  icon: string;
  logo: string;
  banner: string;
  quality_standards_file?: string | null;
}

export interface Topic {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  sections: Section[];
  topic_metadata?: TopicMetadata | null;
  metadata?: TopicMetadata | null;
}

// Union type for any node in the tree
export type ContentNode = Topic | Section | Folder;
