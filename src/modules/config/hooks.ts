import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchConfigs } from '~/api/configs';
import { readErrorMessage } from '~/misc/request-helper';
import { openAPIConfigModal } from '~/store/modals';
import type { ClashGeneralConfig } from '~/store/types';
import type { ClashAPIConfig } from '~/types';

const STARTUP_TIMEOUT_MS = 2000;

export function useConfigsQuery(apiConfig: ClashAPIConfig) {
  const queryClient = useQueryClient();
  const queryKey = ['/configs', apiConfig] as const;

  return useQuery({
    queryKey,
    queryFn: async ({ signal }) => {
      const haveFetched = queryClient.getQueryData<ClashGeneralConfig>(queryKey) !== undefined;
      const controller = new AbortController();
      const onOuterAbort = () => controller.abort();
      signal.addEventListener('abort', onOuterAbort);
      const timeoutId = haveFetched
        ? null
        : setTimeout(() => controller.abort(), STARTUP_TIMEOUT_MS);

      let res: Response;
      try {
        res = await fetchConfigs(apiConfig, controller.signal);
      } catch (err) {
        if (!signal.aborted) openAPIConfigModal();
        throw err;
      } finally {
        signal.removeEventListener('abort', onOuterAbort);
        if (timeoutId !== null) clearTimeout(timeoutId);
      }

      if (!res.ok) {
        console.log('Error fetch configs', res.statusText);
        openAPIConfigModal();
        throw new Error(await readErrorMessage(res, 'Error fetch configs'));
      }

      const payload: ClashGeneralConfig = await res.json();

      return payload;
    },
    retry: false,
    refetchOnWindowFocus: false,
  });
}
