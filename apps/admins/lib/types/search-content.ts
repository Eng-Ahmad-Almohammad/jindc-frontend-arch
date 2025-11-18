'use client';

export interface SearchContentNode {
  id: string;
  type: string;
  title_en: string;
  title_ar: string;
  description_en?: string | null;
  description_ar?: string | null;
  parent: SearchContentNode | null;
  rank: number | null;
}

export interface SearchContentResponse {
  count: number;
  results: SearchContentNode[];
}

export interface SearchContentError {
  error?: string;
  detail?: string;
  [key: string]: unknown;
}
