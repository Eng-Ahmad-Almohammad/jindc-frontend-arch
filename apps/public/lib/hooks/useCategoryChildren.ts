import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createCategory } from '../actions/category-actions';
import type { CreateCategoryInput } from '../actions/category-actions';

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      // Invalidate category queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['category-tree'] });
      queryClient.invalidateQueries({ queryKey: ['category-contents'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error) => {
      console.error('Failed to create category:', error);
    },
  });
}
