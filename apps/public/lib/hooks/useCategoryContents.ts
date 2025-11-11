import { useQuery } from '@tanstack/react-query';
import type { CategoryContentsResponse } from '../actions/category-actions';
import {
  getCategoryContents,
  CategoryApiError,
} from '../actions/category-actions';
import { useToastHttpHandler } from './useToastHttpHandler';

const mapApiErrorToRecord = (
  apiError?: Record<string, unknown>
): Record<string, unknown> | undefined => {
  if (!apiError) {
    return undefined;
  }

  return Object.entries(apiError).reduce<Record<string, unknown>>(
    (accumulator, [key, value]) => {
      if (value !== undefined && value !== null) {
        accumulator[key] = value;
      }
      return accumulator;
    },
    {}
  );
};

export function useCategoryContents(categoryId: string | number) {
  const { handleResponseLike, handleException } = useToastHttpHandler();

  return useQuery<CategoryContentsResponse, Error>({
    queryKey: ['category-contents', String(categoryId)],
    queryFn: async () => {
      try {
        const data = await getCategoryContents(categoryId);
        return data;
      } catch (error: unknown) {
        if (error instanceof CategoryApiError) {
          handleResponseLike({
            status: error.status,
            error: mapApiErrorToRecord(
              error.errors as Record<string, unknown> | undefined
            ),
          });
        } else {
          handleException(error);
        }
        throw error; // keep query in error state
      }
    },
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(categoryId),
  });
}
