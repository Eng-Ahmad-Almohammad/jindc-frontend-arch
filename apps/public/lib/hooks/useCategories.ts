import { useQuery } from '@tanstack/react-query';
import { getCategories, CategoryApiError } from '../actions/category-actions';
import type { Category } from '../types/category';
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

export function useCategories() {
  const { handleResponseLike, handleException } = useToastHttpHandler();

  return useQuery<Category[], Error>({
    queryKey: ['categories'],
    queryFn: async () => {
      try {
        // getCategories throws CategoryApiError for non-2xx
        const data = await getCategories();
        // Optional success toast:
        // handleResponseLike({ status: 200 });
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
  });
}
