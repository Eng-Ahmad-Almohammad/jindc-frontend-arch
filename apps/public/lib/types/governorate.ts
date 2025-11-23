export interface Region {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface District {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  governorate: string;
  created_at?: string;
  updated_at?: string;
}

export interface NearestGovernorate {
  id: string;
  name_en: string;
  name_ar: string;
  code: string;
}

export interface GovernorateDetails {
  id?: string; // ULID format
  code: string;
  name_en: string;
  name_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  area: number; // Area in km² (from API)
  region: Region; // Region is an object, not a string
  districts: District[]; // Districts array
  nearest_governorates?: NearestGovernorate[]; // Nearest governorates (API uses this name, not neighboring_governorates)
  districts_count: number; // Computed count (from list endpoint)
  nearest_governorate_count?: number; // Computed count (from list endpoint)
  // Additional demographic fields (may come from other endpoints)
  density?: number; // Population density per km²
  births?: number; // Birth rate percentage
  deaths?: number; // Death rate percentage
  males?: number; // Male percentage
  females?: number; // Female percentage
  total_population?: number; // Total population
  created_at?: string;
  updated_at?: string;
}

export interface GovernorateApiError {
  error?: string;
  detail?: string;
  code?: string[];
  [key: string]: unknown;
}

export interface GovernorateDetailsApiResponse {
  status: number;
  data?: GovernorateDetails[]; // API returns a list (usually one item or empty)
  error?: GovernorateApiError;
}
