/**
 * Place types for dashboard placement
 */
export type PlaceType = 'main' | 'gov' | 'topic' | 'section' | 'folder';

/**
 * Selected place information
 */
export interface SelectedPlace {
  type: PlaceType;
  entity_id?: string; // Required for all except 'main'
  // Optional metadata for display
  name_en?: string;
  name_ar?: string;
  // Hierarchical path for display (e.g., "Topic > Section > Folder")
  path?: string;
}

/**
 * Governorate data structure
 */
export interface Governorate {
  id: string;
  name_en: string;
  name_ar: string;
  code?: string;
}

/**
 * Topic selection data (for topics tree)
 */
export interface TopicSelectionItem {
  id: string;
  type: 'topic' | 'section' | 'folder';
  name_en: string;
  name_ar: string;
  parent_id?: string;
  parent_type?: 'topic' | 'section';
  children_count?: number;
}

