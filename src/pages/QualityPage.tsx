import cx from 'clsx';
import { useRef, useState } from 'react';

import type { Point, Series } from '~/api/quality';
import { Activity, ChevronRight, RotateCw } from '~/components/shared/FeatherIcons';
import { t } from '~/i18n/en';
import { useQuality, useQualityHistory } from '~/modules/quality/hooks';

import s from './QualityPage.module.scss';

const metrics = ['failure', 'timeout', 'median'] as const;
type Metric = (typeof metrics)[number];
const clock = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const time = (at: number) => clock.format(at * 1000);
const stamp = (at: number) => (at ? new Date(at * 1000).toLocaleString() : t('q_no_time'));
const groupName = (id: string) => id + '-CloudFront-AUTO';
const latest = (item: Series) => item.history.at(-1);
const title = (item: Series) =>
  !item.pop
    ? item.origin + ' · ' + t('q_' + item.origin)
    : item.member || item.origin + ' · ' + item.pop + ' / ' + item.id.slice(-6);
const format = (p: Point | undefined, m: Metric) => {
  const v = p?.[m];
  return v == null ? '—' : m === 'median' ? v + ' ms' : v + '%';
};
function stale(item: Series) {
  const point = latest(item);
  return point && Date.now() / 1000 - point.at > (item.pop ? 2400 : 1200);
}
function kind(value: number) {
  if (value === -1) return 'timed';
  if (value === -2) return 'fail';
  if (value === 0) return 'untyped';
  return value > 1500 ? 'slow' : 'ok';
}
function sampleText(value: number) {
  return value > 0
    ? value + ' ms' + (value > 1500 ? ' · ' + t('q_slow') : '')
    : t('q_' + kind(value));
}

function Strip({ item }: { item: Series }) {
  return (
    <span className={s.strip} aria-label={t('q_oldnew')}>
      {item.samples.map(({ value, at }, i) => (
        <span key={i} className={s[kind(value)]} title={stamp(at) + ' · ' + sampleText(value)} />
      ))}
    </span>
  );
}

function Exit({
  item,
  active,
  blocked,
  selected,
  onClick,
}: {
  item: Series;
  active: boolean;
  blocked: boolean;
  selected: boolean;
  onClick: () => void;
}) {
  const p = latest(item);
  return (
    <button
      type="button"
      className={cx(s.card, s.exit)}
      aria-pressed={selected}
      onClick={onClick}
      title={t('q_view', { name: title(item) })}
    >
      <span className={s.flex}>
        <strong>{item.origin}</strong>
        <span>{t('q_' + item.origin)}</span>
        {active && <span className={s.tag}>{t('backend_in_use')}</span>}
        <span
          className={cx(s.health, blocked || stale(item) ? s.warming : p?.health && s[p.health])}
        >
          {blocked
            ? t('q_blocked')
            : stale(item)
              ? t('q_outdated')
              : p?.health
                ? t('q_' + p.health)
                : t('q_empty')}
        </span>
      </span>
      <span className={s.metrics}>
        {metrics.map((m) => (
          <span key={m}>
            {t('q_' + m)}
            <b>{format(p, m)}</b>
          </span>
        ))}
      </span>
      <span className={s.flex}>
        <span>{t('q_samples', { n: p?.count ?? 0 })}</span>
        <Strip item={item} />
        {p && <time title={stamp(p.at)}>{time(p.at)}</time>}
      </span>
    </button>
  );
}

function Trend({ history, metric, isNode }: { history: Point[]; metric: Metric; isNode: boolean }) {
  const [index, setIndex] = useState<number | null>(null);
  const last = history.length - 1;
  const position = index === null ? last : Math.min(last, index);
  const p = history[position];
  if (!p) return <p className={s.empty}>{t('q_empty')}</p>;
  const from = history[0].at;
  const span = history[last].at - from;
  const x = (a: number) => ((a - from) * 100) / (span || 1);
  const max =
    metric === 'median'
      ? Math.max(100, Math.ceil(Math.max(...history.map((row) => row.median ?? 0)) / 100) * 100)
      : 100;
  const unit = metric === 'median' ? ' ms' : '%';
  const color =
    metric === 'failure'
      ? 'var(--color-danger)'
      : metric === 'timeout'
        ? 'var(--color-warn)'
        : 'var(--color-focus-blue)';
  const path = history
    .map((row, i) => {
      if (row[metric] == null) return '';
      const prev = history[i - 1];
      const connect = prev && prev[metric] != null && row.at - prev.at < (isNode ? 2100 : 1000);
      return (connect ? 'L' : 'M') + x(row.at) + ' ' + (100 - (row[metric] * 100) / max);
    })
    .join(' ');
  const inspect = (fraction: number) => {
    const at = from + fraction * span;
    setIndex(
      history.reduce(
        (best, row, i) => (Math.abs(row.at - at) < Math.abs(history[best].at - at) ? i : best),
        0,
      ),
    );
  };
  return (
    <>
      <div className={s.readout}>
        <b>{format(p, metric)}</b>
        <span title={stamp(p.at)}>
          {time(p.at)} · {t('q_samples', { n: p.count })}
        </span>
        {p.baseline != null && <span>{t('q_baseline', { ms: p.baseline })}</span>}
        {p.spread != null && <span>{t('q_spread', { ms: p.spread })}</span>}
      </div>
      {!path.trim() ? (
        <p className={s.empty}>{t('q_no_metric')}</p>
      ) : !span ? (
        <p className={s.empty}>{t('q_first')}</p>
      ) : (
        <div
          className={s.plot}
          role="slider"
          tabIndex={0}
          aria-label={t('q_' + metric) + ' · ' + t('q_focus')}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={position}
          aria-valuetext={stamp(p.at) + ' · ' + format(p, metric)}
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            inspect((e.clientX - box.left) / box.width);
          }}
          onPointerDown={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            inspect((e.clientX - box.left) / box.width);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') setIndex(null);
          }}
          onBlur={() => setIndex(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
              setIndex(Math.min(position + 1, last));
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
              setIndex(Math.max(position - 1, 0));
            else if (e.key === 'Home') setIndex(0);
            else if (e.key === 'End') setIndex(last);
            else return;
            e.preventDefault();
          }}
        >
          {[0, 50, 100].map((tick) => (
            <span key={tick} className={s.gridline} style={{ bottom: tick + '%' }}>
              <span>
                {(tick * max) / 100}
                {unit}
              </span>
            </span>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path
              d={path}
              fill="none"
              stroke={color}
              strokeLinejoin="round"
              strokeWidth="2.3"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {history.map(
            (row, i) =>
              row[metric] != null && (
                <span
                  key={row.at}
                  className={cx(s.dot, i === position && s.cursor)}
                  style={{
                    left: x(row.at) + '%',
                    bottom: (row[metric] * 100) / max + '%',
                    background: color,
                  }}
                />
              ),
          )}
          <span className={s.marker} style={{ left: x(p.at) + '%' }} />
          <span className={s.axis}>
            {[0, 1, 2, 3, 4].map((tick) => (
              <span key={tick}>{time(from + (span * tick) / 4)}</span>
            ))}
          </span>
        </div>
      )}
    </>
  );
}

function History({ item, updated }: { item: Series; updated: number }) {
  const query = useQualityHistory(item.id, updated);
  const [metric, setMetric] = useState<Metric>('failure');
  const isNode = !!item.pop;
  const history = query.data?.history ?? [];
  const point = latest(item);
  const [inspected, setInspected] = useState<number | null>(null);
  const samples = item.samples.slice().reverse();
  return (
    <>
      <div className={s.panelTitle}>
        <h2>{t('q_history')}</h2>
        <span>
          {t('q_window')} ·{' '}
          {history.length === 1 ? t('q_one') : t('q_points', { n: history.length })}
        </span>
      </div>
      <div className={s.subject}>{title(item)}</div>
      <div className={s.switches}>
        {metrics.map((m) => (
          <button type="button" key={m} aria-pressed={metric === m} onClick={() => setMetric(m)}>
            {t('q_' + m)}
          </button>
        ))}
      </div>
      {query.isError ? (
        <p role="alert">
          {t('q_history_failed')}{' '}
          <button type="button" onClick={() => void query.refetch()}>
            {t('q_retry')}
          </button>
        </p>
      ) : query.isPending ? (
        <p className={s.empty}>{t('q_loading')}</p>
      ) : (
        <Trend history={history} isNode={isNode} metric={metric} />
      )}
      {item.samples.length > 0 && (
        <>
          <div className={s.subhead}>
            <b>{t('q_recent')}</b>
            <span>
              {inspected != null && samples[inspected]
                ? stamp(samples[inspected].at)
                : t('q_recent_first')}
            </span>
          </div>
          <div className={s.samples}>
            {samples.map(({ at, value }, i) => (
              <button
                type="button"
                aria-pressed={inspected === i}
                onClick={() => setInspected(inspected === i ? null : i)}
                key={i}
                title={stamp(at) + ' · ' + sampleText(value)}
                className={s[kind(value)]}
              >
                <i />
                {sampleText(value)}
              </button>
            ))}
          </div>
        </>
      )}
      <p className={s.note}>
        {t(isNode ? 'q_node_source' : 'q_exit_source')}
        {isNode && item.origin === 'DE'
          ? ' ' + t('q_de_source')
          : point?.timeout === null
            ? ' ' + t('q_no_types')
            : ''}
      </p>
      {history.length > 0 && (
        <details className={s.log}>
          <summary>{t('q_records')}</summary>
          <div>
            <table>
              <thead>
                <tr>
                  {['time', 'count', 'failure_short', 'timeout_short', 'median'].map((m) => (
                    <th key={m}>{t('q_' + m)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history
                  .slice()
                  .reverse()
                  .map((p) => (
                    <tr key={p.at}>
                      <td title={stamp(p.at)}>{time(p.at)}</td>
                      <td>{p.count}</td>
                      {metrics.map((m) => (
                        <td key={m}>{format(p, m)}</td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </>
  );
}

export default function QualityPage() {
  const { quality, routes } = useQuality();
  const [chosen, setChosen] = useState('');
  const [all, setAll] = useState(false);
  const detail = useRef<HTMLElement>(null);
  const data = quality.data;
  const proxies = routes.data?.proxies;
  const global = proxies?.GLOBAL?.now;
  const auto = proxies?.['CloudFront-AUTO']?.now;
  const route = global === 'CloudFront-AUTO' ? auto : global;
  const live = route && proxies?.[route]?.now;
  const current = data?.groups.find((g) => groupName(g.id) === route);
  const published = data?.nodes.filter((n) => !!n.member) ?? [];
  const nodes = all ? (data?.nodes ?? []) : published;
  const selected =
    data && ([...data.groups, ...nodes].find((n) => n.id === chosen) ?? current ?? data.groups[0]);
  const choose = (id: string) => {
    setChosen(id);
    if (
      detail.current &&
      (window.innerWidth < 1240 || detail.current.getBoundingClientRect().top < 0)
    ) {
      detail.current.scrollIntoView({ block: 'start' });
    }
  };
  return (
    <main className={s.root}>
      <header className={s.header}>
        <h1>{t('q_title')}</h1>
        {global && (
          <div className={s.route} aria-label={t('q_global')}>
            <Activity size={17} aria-hidden />
            <b>{global === 'CloudFront-AUTO' ? t('q_auto') : t('q_manual')}</b>
            <ChevronRight size={14} aria-hidden />
            <strong>{current?.origin ?? route ?? '—'}</strong>
            {global !== 'CloudFront-AUTO' && auto && (
              <span>
                {t('q_auto')} · {auto.split('-')[0]}
              </span>
            )}
          </div>
        )}
        <div className={s.refresh}>
          {data && (
            <time title={stamp(data.updated)}>{t('q_updated', { time: time(data.updated) })}</time>
          )}
          <button
            type="button"
            aria-label={t('q_refresh')}
            title={t('q_refresh')}
            disabled={quality.isFetching || routes.isFetching}
            onClick={() => {
              void quality.refetch();
              void routes.refetch();
            }}
          >
            <RotateCw size={17} />
          </button>
        </div>
      </header>
      {quality.isPending && <p className={s.empty}>{t('q_loading')}</p>}
      {quality.isError && (
        <p role="alert" className={s.empty}>
          {t(data ? 'q_refresh_failed' : 'q_unavailable')}
        </p>
      )}
      {data && (
        <div className={s.body}>
          <div className={s.exits}>
            {data.groups.map((g) => (
              <Exit
                key={g.id}
                item={g}
                active={g.id === current?.id}
                blocked={!!proxies?.[groupName(g.id)]?.now?.endsWith('-CF-Unavailable')}
                selected={selected?.id === g.id}
                onClick={() => choose(g.id)}
              />
            ))}
          </div>
          <div className={s.split}>
            <section className={cx(s.card, s.list)}>
              <div className={s.panelTitle}>
                <h2>{t('q_nodes')}</h2>
                <div className={s.switches}>
                  <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>
                    {t('q_published')} <small>{published.length}</small>
                  </button>
                  <button type="button" aria-pressed={all} onClick={() => setAll(true)}>
                    {t('All')} <small>{data.nodes.length}</small>
                  </button>
                </div>
              </div>
              <div className={cx(s.row, s.labels)}>
                <span>{t('q_node')}</span>
                <span className={s.recent}>{t('q_recent')}</span>
                <span>{t('q_failure_short')}</span>
                <span>{t('q_timeout_short')}</span>
                <span>{t('q_median')}</span>
              </div>
              {nodes.length === 0 && <p className={s.empty}>{t('q_empty')}</p>}
              {nodes.map((item) => {
                const p = latest(item);
                const active = item.member && item.member === live;
                return (
                  <button
                    type="button"
                    className={s.row}
                    key={item.id}
                    aria-pressed={selected?.id === item.id}
                    title={t('q_view', { name: title(item) })}
                    onClick={() => choose(item.id)}
                  >
                    <span className={s.node}>
                      <span>
                        <b>{item.origin}</b> {item.pop}
                        {active && <span className={s.tag}>{t('backend_in_use')}</span>}
                        {stale(item) && <span className={s.warming}>{t('q_outdated')}</span>}
                      </span>
                      <small>{item.member || t('q_standby') + ' · ' + item.id.slice(-6)}</small>
                    </span>
                    <span className={s.recent}>
                      <Strip item={item} />
                      <small>{t('q_samples', { n: p?.count ?? 0 })}</small>
                    </span>
                    {metrics.map((m) => (
                      <span
                        key={m}
                        title={
                          m === 'timeout' && p?.timeout === null
                            ? t(item.origin === 'DE' ? 'q_de_source' : 'q_no_types')
                            : undefined
                        }
                      >
                        {format(p, m)}
                      </span>
                    ))}
                    <ChevronRight size={15} aria-hidden />
                  </button>
                );
              })}
              <div className={s.legend}>
                {['ok', 'fail', 'timed', 'slow'].map((k) => (
                  <span key={k} className={s[k]}>
                    <i />
                    {t('q_' + k)}
                  </span>
                ))}
              </div>
            </section>
            <section className={cx(s.card, s.detail)} ref={detail}>
              {selected && (
                <History
                  key={selected.id + '-' + (latest(selected)?.at ?? 0)}
                  item={selected}
                  updated={data.updated}
                />
              )}
            </section>
          </div>
          <footer className={s.footer}>
            <span>{t('q_note')}</span>
            <span>{t('q_intervals')}</span>
          </footer>
        </div>
      )}
    </main>
  );
}
