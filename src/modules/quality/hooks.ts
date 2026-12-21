import { useQuery } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';

import { fetchHistory, fetchQuality } from '~/api/quality';
import { proxiesQueryOptions } from '~/modules/proxies/hooks';
import { clashAPIConfigAtom } from '~/store/app';

const interval = 60_000;

export function useQuality() {
  const config = useAtomValue(clashAPIConfigAtom);
  const quality = useQuery({
    queryKey: ['quality', config],
    queryFn: ({ signal }) => fetchQuality(config, signal),
    refetchInterval: interval,
    retry: false,
  });
  const routes = useQuery({ ...proxiesQueryOptions(config), refetchInterval: interval });
  return { quality, routes };
}

export function useQualityHistory(id: string, updated: number) {
  const config = useAtomValue(clashAPIConfigAtom);
  return useQuery({
    queryKey: ['quality', config, id, updated],
    queryFn: ({ signal }) => fetchHistory(config, id, signal),
    staleTime: interval,
    retry: false,
  });
}
