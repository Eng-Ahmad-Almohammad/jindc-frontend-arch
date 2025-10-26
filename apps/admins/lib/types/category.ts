export interface Category {
  id: number;
  name: string;
  description?: string;
  count?: number;
}

export interface ApiError {
  error?: string;
  detail?: string;
}

export interface CategoryNode {
  id: string | number;
  name: string;
  type?: string;
  children?: CategoryNode[];
  updatedDate?: string;
}
