import { getURLAndInit, readErrorMessage } from '~/misc/request-helper';
import type { ClashAPIConfig } from '~/types';

export type Point = {
  at: number;
  count: number;
  failure: number;
  timeout: number | null;
  median: number | null;
  health?: 'healthy' | 'warming' | 'unhealthy';
  baseline?: number;
  spread?: number;
};
export type Series = {
  id: string;
  origin: 'JP2' | 'DE' | 'CL';
  pop: string;
  member: string;
  history: Point[];
  samples: { at: number; value: number }[];
};
export type RouteSwitch = {
  at: number;
  source: Series['origin'];
  target: Series['origin'];
  reason: 'sites' | 'reject' | 'failure' | 'timeout' | 'latency' | 'spread' | 'health' | 'outage';
  verify: number | null;
};
type Snapshot = {
  updated: number;
  groups: Series[];
  nodes: Series[];
  switches?: RouteSwitch[] | null;
};

async function get<T>(config: ClashAPIConfig, path: string, signal: AbortSignal): Promise<T> {
  const { url, init } = getURLAndInit(config);
  const res = await fetch(url + path, { ...init, signal });
  if (!res.ok) throw new Error(await readErrorMessage(res, 'quality'));
  return res.json();
}

export function fetchQuality(config: ClashAPIConfig, signal: AbortSignal) {
  return get<Snapshot>(config, '/quality', signal);
}

export function fetchHistory(config: ClashAPIConfig, id: string, signal: AbortSignal) {
  return get<Series>(config, '/quality/history/' + encodeURIComponent(id), signal);
}
