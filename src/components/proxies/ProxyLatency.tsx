import cx from 'clsx';
import * as React from 'react';

import { t } from '~/i18n/en';

import s0 from './ProxyLatency.module.scss';

type ProxyLatencyProps = {
  number?: number;
  color: string;
  isTesting?: boolean;
  failed?: boolean;
  waiting?: boolean;
  onClick?: () => void;
};

const ANIMATION_DURATION_MS = 450;

export function ProxyLatency({
  number,
  color,
  isTesting,
  failed,
  waiting,
  onClick,
}: ProxyLatencyProps) {
  const hasNumber = typeof number === 'number';
  const textRef = React.useRef<HTMLSpanElement>(null);
  const prevNumberRef = React.useRef(number);

  // Animate by mutating the text node directly instead of setState: during a
  // bulk latency test hundreds of these run concurrently, and going through
  // React would mean hundreds of state updates per frame. React renders the
  // final label; the rAF loop only writes intermediate values on top of it.
  React.useEffect(() => {
    const from = prevNumberRef.current;
    prevNumberRef.current = number;

    // no previous value (first load), unchanged, or currently showing
    // "Testing..." — snap, don't animate
    if (!hasNumber || isTesting || typeof from !== 'number' || from === number) return;

    const to = number as number;
    const startTime = performance.now();
    let rafId: number;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / ANIMATION_DURATION_MS, 1);
      const eased = 1 - (1 - progress) * (1 - progress);
      if (textRef.current) {
        textRef.current.textContent = `${Math.round(from + (to - from) * eased)} ms`;
      }
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [number, hasNumber, isTesting]);

  const label = isTesting
    ? t('latency_testing')
    : waiting
      ? t('latency_waiting')
      : failed
        ? t('latency_failed')
        : hasNumber
          ? `${number} ms`
          : '--';

  const className = cx(s0.proxyLatency, {
    [s0.clickable]: Boolean(onClick),
    [s0.placeholder]: !hasNumber,
    [s0.testing]: isTesting,
  });

  const handleActivate = React.useCallback(
    (e: React.MouseEvent | React.KeyboardEvent) => {
      if ('key' in e && e.key !== 'Enter' && e.key !== ' ') return;
      // The parent card switches proxies, even while a latency test is in flight.
      e.preventDefault();
      e.stopPropagation();
      if (!isTesting) onClick?.();
    },
    [isTesting, onClick],
  );

  return (
    <span
      className={className}
      style={{ color: hasNumber ? color : undefined }}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={handleActivate}
      onKeyDown={handleActivate}
      title={label}
    >
      <span ref={textRef}>{label}</span>
    </span>
  );
}
