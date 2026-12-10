import { getURLAndInit } from '~/misc/request-helper';
import type { ClashAPIConfig } from '~/types';

export function fetchConfigs(apiConfig: ClashAPIConfig, signal: AbortSignal) {
  const { url, init } = getURLAndInit(apiConfig);
  return fetch(url + '/configs', { ...init, signal });
}
