import { useQuery } from '@tanstack/react-query';
import { getCategories } from '../actions/category-actions';
import type { Category } from '../types/category';

export function useCategories() {
  return useQuery<Category[], Error>({
    queryKey: ['categories'],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });
}
