import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { createDashboard, type CreateDashboardInput } from '../actions/create-dashboard-actions';
import type { CreateDashboardApiResponse } from '../actions/create-dashboard-actions';
import { useToastHttpHandler } from './useToastHttpHandler';

interface UseCreateDashboardOptions {
  onSuccess?: (dashboardId: string) => void;
  onError?: (error: unknown) => void;
  suppressSuccessToast?: boolean;
}

export function useCreateDashboard(options?: UseCreateDashboardOptions) {
  const { t } = useTranslation('dashboards');
  const queryClient = useQueryClient();
  const { handleResponseLike, handleException, showToast } =
    useToastHttpHandler();

  return useMutation<
    CreateDashboardApiResponse,
    Error,
    CreateDashboardInput
  >({
    mutationFn: (input) => createDashboard(input),
    onSuccess: (response) => {
      if ((response.status === 201 || response.status === 200) && response.data) {
        const newDashboardId = response.data.id;

        // Invalidate and refetch dashboards
        queryClient.invalidateQueries({ queryKey: ['dashboards'] });

        // Show success toast
        if (!options?.suppressSuccessToast) {
          showToast(
            'success',
            t('createSuccessTitle', { defaultValue: 'Dashboard Created' }),
            t('createSuccessMessage', {
              defaultValue: 'The dashboard has been created successfully.',
            })
          );
        }

        // Call custom success handler
        options?.onSuccess?.(newDashboardId);
      } else {
        // Handle validation errors from API
        if (response.error) {
          // Check for specific field errors
          const errorData = response.error;
          
          // Handle superset_dashboard_id validation error
          if (errorData.superset_dashboard_id && Array.isArray(errorData.superset_dashboard_id) && errorData.superset_dashboard_id.length > 0) {
            // Always use the translation for duplicate dashboard ID error
            showToast(
              'error',
              t('createErrorTitle', { defaultValue: 'Failed to Create Dashboard' }),
              t('errors.supersetDashboardIdExists', {
                defaultValue: 'Dashboard with this Superset Dashboard ID already exists.',
              })
            );
            options?.onError?.(response.error);
            return;
          }
          
          // Handle other validation errors (name_en, name_ar, etc.)
          if (response.status === 400) {
            // Extract first error message from any field
            let errorMessage: string | null = null;
            const errorFields = ['name_en', 'name_ar', 'description_en', 'description_ar', 'entity_id', 'place'];
            
            for (const field of errorFields) {
              if (errorData[field] && Array.isArray(errorData[field]) && errorData[field].length > 0) {
                const msg = errorData[field][0];
                if (typeof msg === 'string') {
                  errorMessage = msg;
                  break;
                }
              }
            }
            
            // Check for general error or detail messages
            if (!errorMessage) {
              if (typeof errorData.error === 'string') {
                errorMessage = errorData.error;
              } else if (typeof errorData.detail === 'string') {
                errorMessage = errorData.detail;
              } else {
                errorMessage = t('errors.validationMessage', {
                  defaultValue: 'Please check the form and try again.',
                });
              }
            }
            
            showToast(
              'error',
              t('createErrorTitle', { defaultValue: 'Failed to Create Dashboard' }),
              errorMessage
            );
            options?.onError?.(response.error);
            return;
          }
          
          // Handle other error statuses
          handleResponseLike({
            response: {
              status: response.status,
              data: response.error,
            },
            defaultTitle: t('createErrorTitle', { defaultValue: 'Failed to Create Dashboard' }),
            defaultMessage: typeof errorData.error === 'string' 
              ? errorData.error 
              : typeof errorData.detail === 'string'
                ? errorData.detail
                : t('errors.validationMessage', {
                    defaultValue: 'Please check the form and try again.',
                  }),
          });
        }

        // Call custom error handler
        options?.onError?.(response.error || new Error('Failed to create dashboard'));
      }
    },
    onError: (error) => {
      handleException(error, {
        defaultTitle: t('errors.unexpectedErrorTitle', {
          defaultValue: 'An Error Occurred',
        }),
        defaultMessage: t('errors.unexpectedErrorMessage', {
          defaultValue: 'An unexpected error occurred. Please try again.',
        }),
      });

      // Call custom error handler
      options?.onError?.(error);
    },
  });
}

