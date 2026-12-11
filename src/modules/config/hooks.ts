import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchConfigs, patchLogLevel } from '~/api/configs';
import { t } from '~/i18n/en';
import { readErrorMessage } from '~/misc/request-helper';
import { openAPIConfigModal } from '~/store/modals';
import { toast } from '~/store/toast';
import type { ClashGeneralConfig } from '~/store/types';
import type { ClashAPIConfig } from '~/types';

const STARTUP_TIMEOUT_MS = 2000;

const configsQueryKey = (apiConfig: ClashAPIConfig) => ['/configs', apiConfig] as const;

export function useConfigsQuery(apiConfig: ClashAPIConfig) {
  const queryClient = useQueryClient();
  const queryKey = configsQueryKey(apiConfig);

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

export function useSetLogLevel(apiConfig: ClashAPIConfig) {
  const queryClient = useQueryClient();
  return useMutation({
    scope: { id: 'set-log-level' },
    mutationFn: async (level: string) => {
      const res = await patchLogLevel(apiConfig, level);
      if (!res.ok) throw new Error(await readErrorMessage(res, 'Error setting log level'));
    },
    onError: (err) => {
      toast('error', t('set_log_level_failed', { message: err.message }));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: configsQueryKey(apiConfig) }),
  });
}
