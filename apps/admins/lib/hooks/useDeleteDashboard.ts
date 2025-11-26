import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteDashboardById } from '../actions/update-dashboard-name-actions';
import { useToastHttpHandler } from './useToastHttpHandler';

interface UseDeleteDashboardOptions {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
  suppressSuccessToast?: boolean;
}

export function useDeleteDashboard(options?: UseDeleteDashboardOptions) {
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    { status: number; error?: { error: string; detail: string } },
    Error,
    string
  >({
    mutationFn: (id) => deleteDashboardById(id),
    onSuccess: (response) => {
      if (response.status === 204 || response.status === 200) {
        // Invalidate queries to refresh the list
        queryClient.invalidateQueries({ queryKey: ['dashboards'] });

        // Show success toast
        if (!options?.suppressSuccessToast) {
          showToast(
            'success',
            'Dashboard Deleted',
            'The dashboard has been deleted successfully.'
          );
        }

        // Call custom success handler
        options?.onSuccess?.();
      } else {
        // Handle error responses
        if (response.error) {
          handleResponseLike({
            response: {
              status: response.status,
              data: response.error,
            },
            defaultTitle: 'Failed to Delete Dashboard',
            defaultMessage: 'Please try again.',
          });
        }

        // Call custom error handler
        options?.onError?.(response.error || new Error('Failed to delete dashboard'));
      }
    },
    onError: (error) => {
      handleException(error, {
        defaultTitle: 'Failed to Delete Dashboard',
        defaultMessage: 'An unexpected error occurred. Please try again.',
      });

      // Call custom error handler
      options?.onError?.(error);
    },
  });
}

