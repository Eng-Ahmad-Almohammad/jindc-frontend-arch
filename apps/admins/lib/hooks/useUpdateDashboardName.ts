import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  updateDashboardNameById,
  type UpdateDashboardNamePayload,
  type UpdateDashboardNameApiResponse,
} from '../actions/update-dashboard-name-actions';
import { useToastHttpHandler } from './useToastHttpHandler';

interface UseUpdateDashboardNameOptions {
  onSuccess?: (dashboard: UpdateDashboardNameApiResponse['data']) => void;
  onError?: (error: unknown) => void;
  suppressSuccessToast?: boolean;
}

export function useUpdateDashboardName(
  options?: UseUpdateDashboardNameOptions
) {
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    UpdateDashboardNameApiResponse,
    Error,
    { id: string; payload: UpdateDashboardNamePayload }
  >({
    mutationFn: ({ id, payload }) => updateDashboardNameById(id, payload),
    onSuccess: (response) => {
      if (response.status === 200 && response.data) {
        // Invalidate queries to refresh the list
        queryClient.invalidateQueries({ queryKey: ['dashboards'] });

        // Show success toast
        if (!options?.suppressSuccessToast) {
          showToast(
            'success',
            'Dashboard Updated',
            'The dashboard has been updated successfully.'
          );
        }

        // Call custom success handler
        options?.onSuccess?.(response.data);
      } else {
        // Handle validation errors from API
        if (response.error) {
          handleResponseLike({
            response: {
              status: response.status,
              data: response.error,
            },
            defaultTitle: 'Failed to Update Dashboard',
            defaultMessage: 'Please check the form and try again.',
          });
        }

        // Call custom error handler
        options?.onError?.(response.error || new Error('Failed to update dashboard'));
      }
    },
    onError: (error) => {
      handleException(error, {
        defaultTitle: 'Failed to Update Dashboard',
        defaultMessage: 'An unexpected error occurred. Please try again.',
      });

      // Call custom error handler
      options?.onError?.(error);
    },
  });
}

