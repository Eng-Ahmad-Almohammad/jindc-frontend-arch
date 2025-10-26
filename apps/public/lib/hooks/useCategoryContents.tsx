import { useQuery } from '@tanstack/react-query';
import { getCategoryContents } from '../actions/category-actions';
import type { CategoryContentsResponse } from '../actions/category-actions';

export function useCategoryContents(categoryId: string | number) {
  return useQuery<CategoryContentsResponse, Error>({
    queryKey: ['category-contents', String(categoryId)],
    queryFn: () => getCategoryContents(categoryId),
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(categoryId),
  });
}
