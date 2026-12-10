const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'always' });

type TimeUnit = 'minute' | 'hour' | 'day' | 'month' | 'year';

function durationParts(minutes: number): [number, TimeUnit] {
  if (minutes < 60) return [minutes, 'minute'];

  const hours = Math.round(minutes / 60);
  if (hours < 24) return [hours, 'hour'];

  const days = Math.round(minutes / (60 * 24));
  if (days < 30) return [days, 'day'];

  const months = Math.round(days / (365.25 / 12));
  if (months < 12) return [months, 'month'];

  return [Math.round(days / 365.25), 'year'];
}

export function formatDurationMinutes(minutes: number): string {
  if (minutes === 0) return 'less than a minute';
  const [value, unit] = durationParts(minutes);
  return `${value} ${unit}${value === 1 ? '' : 's'}`;
}

export function formatRelativeTime(timestamp: string): string {
  const delta = Date.parse(timestamp) - Date.now();
  if (!Number.isFinite(delta)) return '—';
  const minutes = Math.round(Math.abs(delta) / 60_000);
  if (minutes === 0) return delta > 0 ? 'in less than a minute' : 'less than a minute ago';

  const [value, unit] = durationParts(minutes);
  return relativeTime.format(delta > 0 ? value : -value, unit);
}
