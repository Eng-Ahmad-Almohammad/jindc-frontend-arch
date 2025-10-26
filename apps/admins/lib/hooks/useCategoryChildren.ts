import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import {
  getCategoryChildren,
  createCategory,
  type CreateCategoryInput,
} from '../actions/category-actions';
import type { CategoryNode } from '../types/category';

export function useCategoryChildren(categoryId: string | number) {
  return useQuery<CategoryNode[], Error>({
    queryKey: ['category-children', String(categoryId)],
    queryFn: () => getCategoryChildren(categoryId),
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(categoryId),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCategoryInput) => createCategory(input),
    onSuccess: (_data, variables) => {
      // Invalidate lists affected by creation
      queryClient.invalidateQueries({
        queryKey: ['category-contents', String(variables.parent ?? '')],
      });
      queryClient.invalidateQueries({ queryKey: ['category-tree'] });
      queryClient.invalidateQueries({ queryKey: ['category-children'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
