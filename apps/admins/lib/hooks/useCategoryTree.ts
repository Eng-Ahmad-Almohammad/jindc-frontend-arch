import { useQuery } from '@tanstack/react-query';
import {
  getCategoryTree,
  type CategoryContentsResponse,
} from '../actions/category-actions';

export function useCategoryTree(categoryId: string | number) {
  return useQuery<CategoryContentsResponse, Error>({
    queryKey: ['category-tree', String(categoryId)],
    queryFn: () => getCategoryTree(categoryId),
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(categoryId),
  });
}
