import { useQuery } from '@tanstack/react-query';
import {
  getGovernorates,
  type GovernorateApiResponse,
} from '../../actions/governorate-actions';
import type { Governorate } from '../../types/place-selection';

export function useGovernorates() {
  return useQuery<Governorate[], Error, Governorate[], string[]>({
    queryKey: ['governorates'],
    queryFn: async () => {
      const response: GovernorateApiResponse = await getGovernorates();

      if (response.status === 200 && response.data) {
        return response.data;
      }

      const error = new Error(
        response.error?.error ||
          response.error?.detail ||
          `HTTP ${response.status}`
      ) as Error & { status?: number; response?: GovernorateApiResponse };
      error.status = response.status;
      error.response = response;

      throw error;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

