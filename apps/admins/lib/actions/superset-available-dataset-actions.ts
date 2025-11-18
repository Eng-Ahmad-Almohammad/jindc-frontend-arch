'use server';

import type {
  SupersetAvailableDatasetsError,
  SupersetAvailableDatasetsResponse,
  SupersetAvailableDataset,
} from '../types/superset-available-dataset';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/superset`;

class SupersetAvailableDatasetsApiError extends Error {
  status: number;
  details?: SupersetAvailableDatasetsError;

  constructor(
    message: string,
    status: number,
    details?: SupersetAvailableDatasetsError
  ) {
    super(message);
    this.name = 'SupersetAvailableDatasetsApiError';
    this.status = status;
    this.details = details;
  }
}

interface GetSupersetAvailableDatasetsParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface SupersetAvailableDatasetsApiResponse {
  status: number;
  data?: SupersetAvailableDatasetsResponse;
  error?: SupersetAvailableDatasetsError;
}

function buildRequestUrl(params: GetSupersetAvailableDatasetsParams): string {
  const url = new URL(`${API_BASE_URL}/datasets/available/`);

  const pageIndex = Math.max(0, params.page ?? 0);
  const pageSize = params.pageSize ?? 9;
  const search = params.search?.trim();

  url.searchParams.set('page', String(pageIndex + 1));
  url.searchParams.set('page_size', String(pageSize));

  if (search) {
    url.searchParams.set('search', search);
  }

  return url.toString();
}

export async function getSupersetAvailableDatasets(
  params: GetSupersetAvailableDatasetsParams = {}
): Promise<SupersetAvailableDatasetsApiResponse> {
  const requestUrl = buildRequestUrl(params);

  try {
    const response = await fetch(requestUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      let errorData: SupersetAvailableDatasetsError;

      try {
        errorData = await response.json();
      } catch {
        errorData = { error: 'Unknown error occurred' };
      }

      return {
        status: response.status,
        error: errorData,
      };
    }

    const data = (await response.json()) as SupersetAvailableDatasetsResponse;

    return {
      status: 200,
      data,
    };
  } catch (error) {
    console.error('Failed to fetch Superset available datasets:', error);
    const message =
      error instanceof Error ? error.message : 'Network error occurred';
    return {
      status: 500,
      error: {
        error: message,
        detail: message,
      },
    };
  }
}

export async function getSupersetAvailableDatasetDetails(
  supersetId: number
): Promise<SupersetAvailableDataset> {
  const requestUrl = `${API_BASE_URL}/datasets/available/${supersetId}/`;

  try {
    const response = await fetch(requestUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorData =
        (await response.json()) as SupersetAvailableDatasetsError;
      throw new SupersetAvailableDatasetsApiError(
        errorData.detail || errorData.error || `HTTP ${response.status}`,
        response.status,
        errorData
      );
    }

    return (await response.json()) as SupersetAvailableDataset;
  } catch (error) {
    console.error(
      `Failed to fetch Superset available dataset details for ${supersetId}:`,
      error
    );
    if (error instanceof SupersetAvailableDatasetsApiError) {
      throw error;
    }

    throw new SupersetAvailableDatasetsApiError(
      error instanceof Error ? error.message : 'Network error occurred',
      500
    );
  }
}
