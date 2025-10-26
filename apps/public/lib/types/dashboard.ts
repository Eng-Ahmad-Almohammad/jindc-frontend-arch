export interface PublishedDashboard {
  id: string; // ULID format (e.g., "01K6SXACDQ9SQT04T821X49A57")
  uuid: string; // Superset dashboard UUID (e.g., "8")
  embed_uuid: string; // Superset embedded dashboard UUID (e.g., "35eb453d-d573-4054-a446-36fd33f99f4b")
  title: string; // Dashboard title (e.g., "Sales Dashboard")
  url: string; // Superset dashboard URL (e.g., "/superset/dashboard/8/")
  thumbnail_url: string; // Thumbnail URL (e.g., "/api/v1/dashboard/8/thumbnail/...")
  is_active: boolean; // Whether dashboard is active
  created_at: string; // ISO datetime
  updated_at: string; // ISO datetime
  superset_id: string; // Superset dashboard ID (e.g., "8")
}

export interface SupersetGuestToken {
  token: string; // JWT token for Superset embedding
  expires_at: string; // ISO datetime (e.g., "2025-10-05T14:42:50.682781+03:00")
  dashboard_id: string; // Dashboard UUID (e.g., "2604c0b1-17c2-43b5-945a-016d02769c6e")
}

export interface ApiError {
  field_name?: string[];
  detail?: string;
  error?: string;
}
