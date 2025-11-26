export interface DashboardOwner {
  id: number;
  first_name: string;
  last_name: string;
}

export interface AvailableDashboard {
  id: number; // Dashboard ID (e.g., 8)
  uuid: string; // Dashboard UUID (e.g., "04f79081-fb49-7bac-7f14-cc76cd2ad93b")
  dashboard_title: string; // Dashboard title (e.g., "Sales Dashboard")
  url: string; // Superset dashboard URL (e.g., "/superset/dashboard/8/")
  thumbnail_url: string; // Thumbnail URL (e.g., "/api/v1/dashboard/8/thumbnail/...")
  owners: DashboardOwner[]; // Array of owner objects
  created_on_delta_humanized: string; // Humanized creation date (e.g., "5 days ago")
  changed_on_delta_humanized: string; // Humanized last change date (e.g., "4 days ago")
  published: boolean; // Whether dashboard is published
  status: string; // Dashboard status (e.g., "published")
}

export interface ApiError {
  field_name?: string[];
  detail?: string;
  error?: string;
}
